/* 只回答五件事：滑鼠主鍵現在是不是按著、滾輪轉了多少、游標所在的螢幕是不是被全螢幕視窗佔滿，
   游標現在是不是文字用的 I 形，以及系統上一次收到輸入（滑鼠或鍵盤，不分是哪一種）是什麼時候。
   最後兩件事用來讓貓不擋字：滑鼠沒動、也沒按鍵或滾動，卻一直有新的輸入，就當作正在打字。
   只拿得到時間，拿不到按了什麼鍵、打了什麼字，也不看游標底下的文字。
   全螢幕只看視窗的大小、樣式和所屬程式的檔名（用來排除開始功能表、截圖工具等系統畫面），不看標題或內容。
   滾輪要靠低階滑鼠掛鉤才看得到；它只把轉動量加總，其他訊息原封不動放行，不看位置、不讀鍵盤、不記錄任何東西。
   build: x86_64-w64-mingw32-gcc -O2 -s -shared -static-libgcc -o app/button.node native/button.c -luser32 -ldwmapi */
#include <windows.h>
#include <dwmapi.h>
#include <stddef.h>
#include <stdbool.h>
#include <stdint.h>
#include <wchar.h>
typedef void *env_t, *val_t;
typedef val_t (*cb_t)(env_t, void *);
typedef int (*mkfn_t)(env_t, const char *, size_t, cb_t, void *, val_t *);
typedef int (*mkbool_t)(env_t, bool, val_t *);
typedef int (*mkint_t)(env_t, int32_t, val_t *);
typedef int (*setprop_t)(env_t, val_t, const char *, val_t);
static mkbool_t mkbool;
static mkint_t mkint;

/* ---- wheel: a thread of its own, so the mouse never waits for the cats ---- */
static volatile LONG turned;
static HANDLE thread;
static DWORD threadId;

static LRESULT CALLBACK onMouse(int code, WPARAM msg, LPARAM info) {
  if (code == HC_ACTION && msg == WM_MOUSEWHEEL)
    InterlockedExchangeAdd(&turned, (SHORT)HIWORD(((MSLLHOOKSTRUCT *)info)->mouseData));
  return CallNextHookEx(NULL, code, msg, info);
}
static DWORD WINAPI watchWheel(LPVOID ready) {
  MSG m;
  PeekMessageW(&m, NULL, WM_USER, WM_USER, PM_NOREMOVE); /* gives this thread a message queue */
  SetEvent((HANDLE)ready);
  HMODULE self = NULL;
  GetModuleHandleExW(GET_MODULE_HANDLE_EX_FLAG_FROM_ADDRESS | GET_MODULE_HANDLE_EX_FLAG_UNCHANGED_REFCOUNT, (LPCWSTR)(void *)onMouse, &self);
  HHOOK hook = SetWindowsHookExW(WH_MOUSE_LL, onMouse, self, 0);
  if (!hook) return 1;
  while (GetMessageW(&m, NULL, 0, 0) > 0) DispatchMessageW(&m);
  UnhookWindowsHookEx(hook);
  return 0;
}
static val_t wheelOn(env_t env, void *info) {
  (void)env; (void)info;
  if (thread) return NULL;
  HANDLE ready = CreateEventW(NULL, TRUE, FALSE, NULL);
  if (!ready) return NULL;
  InterlockedExchange(&turned, 0);
  thread = CreateThread(NULL, 0, watchWheel, ready, 0, &threadId);
  if (thread) { SetThreadPriority(thread, THREAD_PRIORITY_TIME_CRITICAL); WaitForSingleObject(ready, 1000); }
  CloseHandle(ready);
  return NULL;
}
static val_t wheelOff(env_t env, void *info) {
  (void)env; (void)info;
  if (!thread) return NULL;
  PostThreadMessageW(threadId, WM_QUIT, 0, 0);
  WaitForSingleObject(thread, 1000);
  CloseHandle(thread);
  thread = NULL;
  InterlockedExchange(&turned, 0);
  return NULL;
}
static val_t wheel(env_t env, void *info) {
  (void)info;
  val_t r = NULL;
  mkint(env, (int32_t)InterlockedExchange(&turned, 0), &r);
  return r;
}

static val_t down(env_t env, void *info) {
  (void)info;
  val_t r = NULL;
  int key = GetSystemMetrics(SM_SWAPBUTTON) ? VK_RBUTTON : VK_LBUTTON;
  mkbool(env, (GetAsyncKeyState(key) & 0x8000) != 0, &r);
  return r;
}

/* ---- is the pointer shaped like a text cursor right now; only its shape, never what is under it ---- */
static val_t onText(env_t env, void *info) {
  (void)info;
  val_t r = NULL;
  CURSORINFO c = {.cbSize = sizeof c};
  mkbool(env, GetCursorInfo(&c) && (c.flags & CURSOR_SHOWING) && c.hCursor && c.hCursor == LoadCursorW(NULL, (LPCWSTR)IDC_IBEAM), &r);
  return r;
}
/* ---- when Windows last got any input at all. A time and nothing else: not which device, not which key ---- */
static val_t lastInput(env_t env, void *info) {
  (void)info;
  val_t r = NULL;
  LASTINPUTINFO l = {.cbSize = sizeof l};
  mkint(env, GetLastInputInfo(&l) ? (int32_t)l.dwTime : 0, &r);
  return r;
}

/* ---- is a full-screen window (video, game, slide show) in front on the pointer's screen ---- */
#define CLOAKED 14 /* DWMWA_CLOAKED */
typedef struct { HMONITOR mon; RECT area; bool full; } look_t;

/* parts of Windows that briefly, or invisibly, cover the whole screen */
static bool isSystem(DWORD pid) {
  static const wchar_t *const names[] = {L"explorer.exe", L"StartMenuExperienceHost.exe", L"SearchHost.exe", L"SearchApp.exe", L"ShellExperienceHost.exe", L"ShellHost.exe", L"TextInputHost.exe", L"LockApp.exe", L"ScreenClippingHost.exe", L"SnippingTool.exe"};
  wchar_t path[1024];
  DWORD n = 1024;
  HANDLE p = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, FALSE, pid);
  if (!p) return false;
  BOOL ok = QueryFullProcessImageNameW(p, 0, path, &n);
  CloseHandle(p);
  if (!ok) return false;
  const wchar_t *base = wcsrchr(path, L'\\');
  base = base ? base + 1 : path;
  for (size_t i = 0; i < sizeof names / sizeof *names; i++) if (!_wcsicmp(base, names[i])) return true;
  return false;
}
/* called front to back; FALSE stops: the first ordinary window on this screen decides */
static BOOL CALLBACK lookAt(HWND w, LPARAM arg) {
  look_t *l = (look_t *)arg;
  if (!IsWindowVisible(w) || IsIconic(w)) return TRUE;
  LONG ex = GetWindowLongW(w, GWL_EXSTYLE), style = GetWindowLongW(w, GWL_STYLE);
  if (ex & (WS_EX_TRANSPARENT | WS_EX_NOACTIVATE)) return TRUE; /* overlays that let clicks through or never take focus */
  RECT r;
  if (!GetWindowRect(w, &r) || r.right - r.left < 40 || r.bottom - r.top < 40) return TRUE;
  if (MonitorFromWindow(w, MONITOR_DEFAULTTONULL) != l->mon) return TRUE;
  DWORD hidden = 0;
  if (SUCCEEDED(DwmGetWindowAttribute(w, CLOAKED, &hidden, sizeof hidden)) && hidden) return TRUE;
  BYTE alpha = 255; DWORD how = 0;
  if ((ex & WS_EX_LAYERED) && GetLayeredWindowAttributes(w, NULL, &alpha, &how) && (how & LWA_ALPHA) && !alpha) return TRUE;
  wchar_t cls[64] = L"";
  GetClassNameW(w, cls, 64);
  if (!wcscmp(cls, L"Progman") || !wcscmp(cls, L"WorkerW")) return FALSE; /* the desktop itself */
  DWORD pid = 0;
  GetWindowThreadProcessId(w, &pid);
  bool covers = r.left <= l->area.left && r.top <= l->area.top && r.right >= l->area.right && r.bottom >= l->area.bottom;
  if (!covers || pid == GetCurrentProcessId())
    return (ex & (WS_EX_TOPMOST | WS_EX_TOOLWINDOW)) || GetWindow(w, GW_OWNER) ? TRUE : FALSE; /* small helpers do not decide */
  if (isSystem(pid)) return TRUE;
  /* a merely maximised window also covers the screen when that screen has no fixed taskbar */
  if (IsZoomed(w) && (style & (WS_THICKFRAME | WS_DLGFRAME)) && !(EqualRect(&r, &l->area) && !wcscmp(cls, L"ApplicationFrameWindow"))) return FALSE;
  l->full = true;
  return FALSE;
}
static val_t full(env_t env, void *info) {
  (void)info;
  val_t r = NULL;
  look_t l = {0};
  POINT p;
  MONITORINFO m = {.cbSize = sizeof m};
  if (GetCursorPos(&p) && (l.mon = MonitorFromPoint(p, MONITOR_DEFAULTTONEAREST)) && GetMonitorInfoW(l.mon, &m)) {
    l.area = m.rcMonitor;
    EnumWindows(lookAt, (LPARAM)&l);
  }
  mkbool(env, l.full, &r);
  return r;
}

/* Node-API entry points live in the host .exe; look them up at run time so no import library is needed */
__declspec(dllexport) val_t napi_register_module_v1(env_t env, val_t exports) {
  HMODULE host = GetModuleHandleW(NULL);
  mkfn_t mkfn = (mkfn_t)(void *)GetProcAddress(host, "napi_create_function");
  mkbool = (mkbool_t)(void *)GetProcAddress(host, "napi_get_boolean");
  mkint = (mkint_t)(void *)GetProcAddress(host, "napi_create_int32");
  setprop_t setprop = (setprop_t)(void *)GetProcAddress(host, "napi_set_named_property");
  if (!mkfn || !mkbool || !mkint || !setprop) return exports;
  static const struct { const char *name; cb_t fn; } all[] = {{"isDown", down}, {"wheel", wheel}, {"wheelOn", wheelOn}, {"wheelOff", wheelOff}, {"full", full}, {"onText", onText}, {"lastInput", lastInput}};
  for (int i = 0; i < 7; i++) {
    val_t fn = NULL;
    if (mkfn(env, all[i].name, (size_t)-1, all[i].fn, NULL, &fn) == 0) setprop(env, exports, all[i].name, fn);
  }
  return exports;
}
__declspec(dllexport) int node_api_module_get_api_version_v1(void) { return 8; }

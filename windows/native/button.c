/* 只回答兩件事：滑鼠主鍵現在是不是按著，以及滾輪轉了多少。
   滾輪要靠低階滑鼠掛鉤才看得到；它只把轉動量加總，其他訊息原封不動放行，不看位置、不讀鍵盤、不記錄任何東西。
   build: x86_64-w64-mingw32-gcc -O2 -s -shared -static-libgcc -o app/button.node native/button.c -luser32 */
#include <windows.h>
#include <stddef.h>
#include <stdbool.h>
#include <stdint.h>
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

/* Node-API entry points live in the host .exe; look them up at run time so no import library is needed */
__declspec(dllexport) val_t napi_register_module_v1(env_t env, val_t exports) {
  HMODULE host = GetModuleHandleW(NULL);
  mkfn_t mkfn = (mkfn_t)(void *)GetProcAddress(host, "napi_create_function");
  mkbool = (mkbool_t)(void *)GetProcAddress(host, "napi_get_boolean");
  mkint = (mkint_t)(void *)GetProcAddress(host, "napi_create_int32");
  setprop_t setprop = (setprop_t)(void *)GetProcAddress(host, "napi_set_named_property");
  if (!mkfn || !mkbool || !mkint || !setprop) return exports;
  static const struct { const char *name; cb_t fn; } all[] = {{"isDown", down}, {"wheel", wheel}, {"wheelOn", wheelOn}, {"wheelOff", wheelOff}};
  for (int i = 0; i < 4; i++) {
    val_t fn = NULL;
    if (mkfn(env, all[i].name, (size_t)-1, all[i].fn, NULL, &fn) == 0) setprop(env, exports, all[i].name, fn);
  }
  return exports;
}
__declspec(dllexport) int node_api_module_get_api_version_v1(void) { return 8; }

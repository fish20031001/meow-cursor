/* 只回答一件事：滑鼠主鍵現在是不是按著。不裝掛鉤、不讀鍵盤、不記錄任何東西。
   build: x86_64-w64-mingw32-gcc -O2 -s -shared -static-libgcc -o app/button.node native/button.c -luser32 */
#include <windows.h>
#include <stddef.h>
#include <stdbool.h>
typedef void *env_t, *val_t;
typedef val_t (*cb_t)(env_t, void *);
typedef int (*mkfn_t)(env_t, const char *, size_t, cb_t, void *, val_t *);
typedef int (*mkbool_t)(env_t, bool, val_t *);
static mkbool_t mkbool;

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
  val_t fn = NULL;
  if (!mkfn || !mkbool || mkfn(env, "isDown", (size_t)-1, down, NULL, &fn) != 0) return exports;
  return fn;
}
__declspec(dllexport) int node_api_module_get_api_version_v1(void) { return 8; }

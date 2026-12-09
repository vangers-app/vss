// The Emscripten build has no SDL3_net port, and the wasm app does not need
// multiplayer. This header replaces <SDL3_net/SDL_net.h> in that build: every
// call fails, so XSocketInit() reports an error and no socket opens.
#ifndef VSS_SDL3_NET_STUB_H
#define VSS_SDL3_NET_STUB_H

#include <SDL3/SDL.h>

struct NET_Address;
struct NET_StreamSocket;
enum NET_Status { NET_FAILURE = -1, NET_WAITING = 0, NET_SUCCESS = 1 };

inline bool NET_Init() {
	return SDL_SetError("Network is not available in this build");
}
inline void NET_Quit() {}
inline NET_Address **NET_GetLocalAddresses(int *) {
	return nullptr;
}
inline void NET_FreeLocalAddresses(NET_Address **) {}
inline const char *NET_GetAddressString(NET_Address *) {
	return nullptr;
}
inline NET_Address *NET_ResolveHostname(const char *) {
	return nullptr;
}
inline NET_Status NET_WaitUntilResolved(NET_Address *, Sint32) {
	return NET_FAILURE;
}
inline void NET_UnrefAddress(NET_Address *) {}
inline NET_StreamSocket *NET_CreateClient(NET_Address *, Uint16, SDL_PropertiesID) {
	return nullptr;
}
inline NET_Status NET_WaitUntilConnected(NET_StreamSocket *, Sint32) {
	return NET_FAILURE;
}
inline void NET_DestroyStreamSocket(NET_StreamSocket *) {}
inline bool NET_WriteToStreamSocket(NET_StreamSocket *, const void *, int) {
	return false;
}
inline int NET_GetStreamSocketPendingWrites(NET_StreamSocket *) {
	return -1;
}
inline int NET_WaitUntilStreamSocketDrained(NET_StreamSocket *, Sint32) {
	return -1;
}
inline int NET_WaitUntilInputAvailable(void **, int, Sint32) {
	return -1;
}
inline int NET_ReadFromStreamSocket(NET_StreamSocket *, void *, int) {
	return -1;
}

#endif

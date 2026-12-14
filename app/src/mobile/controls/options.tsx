import { Bridge } from "../bridge";
import { MapControlsKind } from "../map-frame";

let bridge: Bridge;
const defaultZoom = 1.0;

export function init(aBridge: Bridge) {
    bridge = aBridge;
    bridge.native.setStorageItem("ui.camera.follow", isCameraFollowEnabled() + "");
    bridge.native.setStorageItem("ui.road.zoom", getRoadZoom() + "");
    bridge.native.setStorageItem("ui.escave.side", getEscaveSide());
    bridge.native.setStorageItem("ui.escave.panel", getEscavePanel());
}

export function isMirroredEnabled() {
    return localStorage.getItem("ui.mirrored") !== "false";
}

export function setMirrored(enabled: boolean) {
    localStorage.setItem("ui.mirrored", enabled ? "true" : "false");
}

export function getEscaveSide(): "left" | "right" {
    return localStorage.getItem("ui.escave.side") === "right" ? "right" : "left";
}

export function setEscaveSide(side: "left" | "right") {
    localStorage.setItem("ui.escave.side", side);
    bridge.native.setStorageItem("ui.escave.side", side);
}

export function getEscavePanel(): "auto" | "off" {
    return localStorage.getItem("ui.escave.panel") === "off" ? "off" : "auto";
}

export function setEscavePanel(panel: "auto" | "off") {
    localStorage.setItem("ui.escave.panel", panel);
    bridge.native.setStorageItem("ui.escave.panel", panel);
}

export function isCameraFollowEnabled() {
    return localStorage.getItem("ui.camera.follow") !== "false";
}

export function setCameraFollow(enabled: boolean) {
    localStorage.setItem("ui.camera.follow", enabled ? "true" : "false");
    bridge.native.setStorageItem("ui.camera.follow", enabled ? "true" : "false");
}

export function getControlsKind(): MapControlsKind | null {
    return localStorage.getItem("ui.controls.kind") as MapControlsKind | null;
}

export function setControlsKind(kind: MapControlsKind) {
    localStorage.setItem("ui.controls.kind", kind);
}

export function getRoadZoom(): number {
    const zoomString = localStorage.getItem("ui.road.zoom");
    if (zoomString === null) {
        return defaultZoom;
    }

    try {
        return Number.parseFloat(zoomString);
    } catch (e) {
        return defaultZoom;
    }
}

export function setRoadZoom(zoom: number) {
    localStorage.setItem("ui.road.zoom", zoom + "");
    bridge.native.setStorageItem("ui.road.zoom", zoom + "");
}

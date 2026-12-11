export type UIType = "default" | "main-menu" | "escave" |
    "way83+" | "way83-inventory" | "way83-text" |
    "menu" | "pause" | "shop" | "credits";

const global = new Function("return this;")();

interface GlobalState {
    storage: { [key: string]: string },
    uiType: UIType,
};

export function state(): GlobalState {
    if (global.globalState === undefined) {
        const globalState: GlobalState = {
            storage: {},
            uiType: "default",
        };
        global.globalState = globalState;
    }

    return global.globalState;
}

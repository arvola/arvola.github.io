import type { SelectField } from "@sveltia/cms";
import { ICONS } from "../../lib/icons.ts";

export function iconField(variant: "line" | "fill"): SelectField {
    return {
        name: "icon",
        label: "Icon",
        widget: "select",
        options: Object.keys(ICONS).filter((icon) => icon.endsWith(`-${variant}`)),
        required: false,
    };
}

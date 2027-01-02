import type { HostInstance } from 'react-native';

/** Where something is drawn, and its size. */
export interface Box {
    left: number;
    top: number;
    width: number;
    height: number;
}

/** What remembers where the parts of a screen are drawn, so they can be measured together. */
export interface Places<Part extends string> {
    /** Return the `ref` of a part. */
    ref: (part: Part) => (view: HostInstance | null) => void;
    /** Return the place of each part in the window now. */
    measure: () => Map<Part, Box>;
}

/** Create the places of a screen. */
export function createPlaces<Part extends string>(): Places<Part> {
    const views = new Map<Part, HostInstance>();
    return {
        ref: (part) => (view) => {
            if (view) views.set(part, view);
            else views.delete(part);
        },
        measure() {
            const boxes = new Map<Part, Box>();
            views.forEach((view, part) => {
                view.measureInWindow((left, top, width, height) => { boxes.set(part, { left, top, width, height }); });
            });
            return boxes;
        }
    };
}

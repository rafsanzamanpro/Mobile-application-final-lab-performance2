// Scanner screen theke form e value pathanor choto shared jayga
let scannedId: string | null = null;

export const setScannedId = (id: string) => {
    scannedId = id;
};

// ekbar porle muche jay
export const takeScannedId = () => {
    const id = scannedId;
    scannedId = null;
    return id;
};

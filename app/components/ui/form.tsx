"use client";

import React, { useState } from "react";

const Table = () => {
    const [doc, setDoc] = useState<File | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (file) {
            setDoc(file);
        }
    };

    return (
        <div>
            <label htmlFor="file">Choose a PDF or image to upload</label>

            <input
                id="file"
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileChange}
            />

            {doc && <p>Selected file: {doc.name}</p>}
        </div>
    );
};

export default Table;

"use client";
import {
  useCopilotAction,
  useCopilotReadable,
} from "@copilotkit/react-core";
import React from "react";
import Spreadsheet from "react-spreadsheet";
import { canonicalSpreadsheetData } from "../utils/canonicalSpreadsheetData";
import { SpreadsheetData, SpreadsheetRow } from "../types";
import { PreviewSpreadsheetChanges } from "./PreviewSpreadsheetChanges";
import { Plus } from "lucide-react";

interface MainAreaProps {
  spreadsheet: SpreadsheetData;
  setSpreadsheet: (spreadsheet: SpreadsheetData) => void;
}

const SingleSpreadsheet = ({ spreadsheet, setSpreadsheet }: MainAreaProps) => {
  useCopilotReadable({
    description: "The current spreadsheet",
    value: spreadsheet,
  });

  useCopilotAction({
    name: "suggestSpreadsheetOverride",
    description: "Suggest an override of the current spreadsheet",
    parameters: [
      {
        name: "rows",
        type: "object[]",
        description: "The rows of the spreadsheet",
        attributes: [
          {
            name: "cells",
            type: "object[]",
            description: "The cells of the row",
            attributes: [
              {
                name: "value",
                type: "string",
                description: "The value of the cell",
              },
            ],
          },
        ],
      },
      {
        name: "title",
        type: "string",
        description: "The title of the spreadsheet",
        required: false,
      },
    ],
    render: (props) => {
      const { rows } = props.args;
      const newRows = canonicalSpreadsheetData(rows);
      return (
        <PreviewSpreadsheetChanges
          preCommitTitle="Replace contents"
          postCommitTitle="Changes committed"
          newRows={newRows}
          commit={(rows) => {
            setSpreadsheet({
              title: spreadsheet.title,
              rows: rows,
            });
          }}
        />
      );
    },
    handler: ({ rows, title }) => {
      console.log(rows, title);
    },
  });

  useCopilotAction({
    name: "appendToSpreadsheet",
    description: "Append rows to the current spreadsheet",
    parameters: [
      {
        name: "rows",
        type: "object[]",
        description: "The new rows of the spreadsheet",
        attributes: [
          {
            name: "cells",
            type: "object[]",
            description: "The cells of the row",
            attributes: [
              {
                name: "value",
                type: "string",
                description: "The value of the cell",
              },
            ],
          },
        ],
      },
    ],
    render: (props) => {
      const status = props.status;
      const { rows } = props.args;
      const newRows = canonicalSpreadsheetData(rows);
      return (
        <div className="p-3 rounded-lg bg-secondary/30">
          <p className="text-xs text-muted-foreground mb-2">Status: {status}</p>
          <Spreadsheet data={newRows} />
        </div>
      );
    },
    handler: ({ rows }) => {
      const canonicalRows = canonicalSpreadsheetData(rows);
      setSpreadsheet({
        title: spreadsheet.title,
        rows: [...spreadsheet.rows, ...canonicalRows],
      });
    },
  });

  return (
    <div className="flex-1 overflow-auto">
      <input
        type="text"
        value={spreadsheet.title}
        className="w-full p-2 mb-4 text-center text-xl font-bold outline-none bg-transparent
                   border-b border-transparent hover:border-border focus:border-primary transition-colors"
        onChange={(e) =>
          setSpreadsheet({ ...spreadsheet, title: e.target.value })
        }
      />
      <div className="flex items-start gap-3">
        <div className="overflow-auto rounded-lg border border-border/30">
          <Spreadsheet
            data={spreadsheet.rows}
            onChange={(data) => {
              setSpreadsheet({ ...spreadsheet, rows: data as SpreadsheetRow[] });
            }}
          />
        </div>
        <button
          className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white
                     transition-all duration-200 shrink-0"
          onClick={() => {
            const spreadsheetRows = [...spreadsheet.rows];
            for (let i = 0; i < spreadsheet.rows.length; i++) {
              spreadsheet.rows[i].push({ value: "" });
            }
            setSpreadsheet({ ...spreadsheet, rows: spreadsheetRows });
          }}
          title="Add column"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <button
        className="mt-3 p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white
                   transition-all duration-200"
        onClick={() => {
          const numberOfColumns = spreadsheet.rows[0].length;
          const newRow: SpreadsheetRow = [];
          for (let i = 0; i < numberOfColumns; i++) {
            newRow.push({ value: "" });
          }
          setSpreadsheet({
            ...spreadsheet,
            rows: [...spreadsheet.rows, newRow],
          });
        }}
        title="Add row"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
};

export default SingleSpreadsheet;

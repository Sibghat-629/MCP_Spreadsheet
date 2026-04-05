import { CheckCircleIcon } from "@heroicons/react/20/solid";
import { SpreadsheetRow } from "../types";
import { useState } from "react";
import Spreadsheet from "react-spreadsheet";

export interface PreviewSpreadsheetChanges {
  preCommitTitle: string;
  postCommitTitle: string;
  newRows: SpreadsheetRow[];
  commit: (rows: SpreadsheetRow[]) => void;
}

export function PreviewSpreadsheetChanges(props: PreviewSpreadsheetChanges) {
  const [changesCommitted, setChangesCommitted] = useState(false);

  return (
    <div className="flex flex-col p-3 rounded-xl bg-secondary/20 border border-border/30">
      <div className="overflow-auto rounded-lg">
        <Spreadsheet data={props.newRows} />
      </div>
      <div className="mt-4">
        {changesCommitted ? (
          <button
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold 
                       bg-emerald-500/10 text-emerald-500 cursor-not-allowed"
            disabled
          >
            {props.postCommitTitle}
            <CheckCircleIcon className="-mr-0.5 h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <button
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold 
                       bg-gradient-to-r from-primary to-purple-500 text-white shadow-sm 
                       hover:shadow-lg hover:shadow-primary/25 hover:scale-[1.02]
                       transition-all duration-300"
            onClick={() => {
              props.commit(props.newRows);
              setChangesCommitted(true);
            }}
          >
            {props.preCommitTitle}
          </button>
        )}
      </div>
    </div>
  );
}

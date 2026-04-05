"use client";
import React, { useState } from "react";
import { SpreadsheetData } from "../types";
import SingleSpreadsheet from "./SingleSpreadsheet";
import ChartRenderer from "./ChartRenderer";
import { Plus, X, FileSpreadsheet, ChartPie as ChartIcon, Table2 } from "lucide-react";

const SpreadsheetRenderer = () => {
  const [spreadsheets, setSpreadsheets] = React.useState<SpreadsheetData[]>([
    {
      title: "Sample Analysis",
      rows: [
        [{ value: "Product" }, { value: "Sales" }, { value: "Growth" }],
        [{ value: "Gadget A" }, { value: "120" }, { value: "15" }],
        [{ value: "Widget B" }, { value: "80" }, { value: "22" }],
        [{ value: "Thing C" }, { value: "95" }, { value: "10" }],
      ],
    },
  ]);
  const [selectedSpreadsheetIndex, setSelectedSpreadsheetIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"table" | "chart">("table");

  const addSpreadsheet = () => {
    setSpreadsheets((prev) => [
      ...prev,
      {
        title: `Spreadsheet ${prev.length + 1}`,
        rows: [
          [{ value: "" }, { value: "" }, { value: "" }],
          [{ value: "" }, { value: "" }, { value: "" }],
          [{ value: "" }, { value: "" }, { value: "" }],
        ],
      },
    ]);
    setSelectedSpreadsheetIndex(spreadsheets.length);
  };

  const removeSpreadsheet = (index: number) => {
    if (spreadsheets.length <= 1) return;
    setSpreadsheets((prev) => prev.filter((_, i) => i !== index));
    if (selectedSpreadsheetIndex >= spreadsheets.length - 1) {
      setSelectedSpreadsheetIndex(Math.max(0, spreadsheets.length - 2));
    }
  };

  const currentSpreadsheet = spreadsheets[selectedSpreadsheetIndex];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Tab bar and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-hide">
          {spreadsheets.map((sheet, index) => (
            <button
              key={index}
              onClick={() => setSelectedSpreadsheetIndex(index)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-t-xl text-sm font-semibold
                          transition-all duration-300 group shrink-0 relative ${
                selectedSpreadsheetIndex === index
                  ? "bg-card text-primary shadow-sm border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
              }`}
            >
              <FileSpreadsheet className={`w-4 h-4 ${selectedSpreadsheetIndex === index ? "text-primary" : "text-muted-foreground"}`} />
              {sheet.title}
              {spreadsheets.length > 1 && (
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    removeSpreadsheet(index);
                  }}
                  className="ml-1 p-1 rounded-md hover:bg-destructive/10 hover:text-destructive
                             opacity-0 group-hover:opacity-100 transition-all duration-200"
                >
                  <X className="w-3 h-3" />
                </span>
              )}
            </button>
          ))}
          <button
            onClick={addSpreadsheet}
            className="p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary/40
                       transition-all duration-300 shrink-0"
            title="Create new analysis"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <div className="flex bg-secondary/40 p-1 rounded-xl border border-border/30 shadow-inner">
          <button
            onClick={() => setViewMode("table")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 ${
              viewMode === "table"
                ? "bg-card text-primary shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            Table
          </button>
          <button
            onClick={() => setViewMode("chart")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 ${
              viewMode === "chart"
                ? "bg-card text-primary shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ChartIcon className="w-3.5 h-3.5" />
            Charts
          </button>
        </div>
      </div>

      {/* Spreadsheet Content */}
      <div className="glass rounded-2xl p-6 shadow-xl card-hover relative overflow-hidden group">
        {/* Subtle background glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-all duration-1000" />
        
        {viewMode === "table" ? (
          <div className="animate-fade-in-up">
            <SingleSpreadsheet
              spreadsheet={currentSpreadsheet}
              setSpreadsheet={(spreadsheet) => {
                setSpreadsheets((prev) => {
                  const newSpreadsheets = [...prev];
                  newSpreadsheets[selectedSpreadsheetIndex] = spreadsheet;
                  return newSpreadsheets;
                });
              }}
            />
          </div>
        ) : (
          <div className="animate-fade-in-up">
            <ChartRenderer spreadsheet={currentSpreadsheet} />
          </div>
        )}
      </div>
    </div>
  );
};

export default SpreadsheetRenderer;

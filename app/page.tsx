"use client";

import { useState } from "react";
import { GoogleGenAI } from "@google/genai";
import { FileJson, FileCode2, ArrowRight, Loader2, Upload } from "lucide-react";

export default function Page() {
  const [qvwText, setQvwText] = useState("");
  const [loadScript, setLoadScript] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<string>>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setter(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleGenerate = async () => {
    if (!qvwText || !loadScript) {
      setError("Please provide both QVW Extracted Content and Load Script.");
      return;
    }

    setLoading(true);
    setError("");
    setOutput("");

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
      const prompt = `You are an expert QlikView BI developer and data model analyst.

Your task is to perform deep reverse engineering of a QlikView application using:
1) QVW UI layer metadata
2) Load script

QVW Extracted Content:
${qvwText}

Load Script:
${loadScript}

Return ONLY valid JSON in this format:
{
  "reportSheets": [
    {
      "sheetName": "string",
      "rows": [
        {
          "srNo": "number",
          "chartType": "string",
          "chartName": "string",
          "dimension": "string",
          "measure": "string",
          "expression": "string",
          "variablesUsed": ["string"],
          "sourceTable": "string",
          "sourceColumn": "string",
          "conditions": "string",
          "comments": "string"
        }
      ]
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      setOutput(response.text || "");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during generation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans text-gray-900">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">QlikView to Tableau Analyzer</h1>
          <p className="text-gray-500">Extract metadata and generate structured JSON documentation for migration.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 font-semibold text-gray-700">
                  <FileCode2 className="w-5 h-5 text-blue-500" />
                  <span>QVW Extracted Content</span>
                </label>
                <label className="cursor-pointer flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700 font-medium bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-md transition-colors">
                  <Upload className="w-4 h-4" />
                  <span>Upload File</span>
                  <input
                    type="file"
                    accept=".txt,.csv,.json,.xml,.qvw"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, setQvwText)}
                  />
                </label>
              </div>
              <textarea
                className="w-full h-64 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none font-mono text-sm"
                placeholder="Paste QVW UI layer metadata here or upload a file..."
                value={qvwText}
                onChange={(e) => setQvwText(e.target.value)}
              />
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 font-semibold text-gray-700">
                  <FileCode2 className="w-5 h-5 text-green-500" />
                  <span>Load Script</span>
                </label>
                <label className="cursor-pointer flex items-center space-x-1 text-sm text-green-600 hover:text-green-700 font-medium bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-md transition-colors">
                  <Upload className="w-4 h-4" />
                  <span>Upload File</span>
                  <input
                    type="file"
                    accept=".txt,.qvs,.sql"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, setLoadScript)}
                  />
                </label>
              </div>
              <textarea
                className="w-full h-64 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none resize-none font-mono text-sm"
                placeholder="Paste Load Script (ETL logic) here or upload a file..."
                value={loadScript}
                onChange={(e) => setLoadScript(e.target.value)}
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <span>Generate Documentation</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            {error && (
              <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
                {error}
              </div>
            )}
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col h-full">
            <label className="flex items-center space-x-2 font-semibold text-gray-700 mb-3">
              <FileJson className="w-5 h-5 text-purple-500" />
              <span>Generated JSON Output</span>
            </label>
            <div className="flex-1 bg-gray-900 rounded-lg p-4 overflow-auto relative min-h-[500px]">
              {output ? (
                <pre className="text-green-400 font-mono text-sm whitespace-pre-wrap">
                  {output}
                </pre>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-gray-500 font-mono text-sm">
                  Output will appear here...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

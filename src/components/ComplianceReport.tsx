import {
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";
import type { ComplianceResult, Defect, Standard } from "@/types/inspection";

function SeverityBadge({ severity }: { severity: Defect["severity"] }) {
  const styles = {
    critical: "bg-red-500/20 text-red-400",
    major: "bg-orange-500/20 text-orange-400",
    minor: "bg-yellow-500/20 text-yellow-400",
  };

  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${styles[severity]}`}
    >
      {severity}
    </span>
  );
}

export function ComplianceReport({ result }: { result: ComplianceResult }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-2xl bg-buddy-mid p-5">
      {/* Verdict */}
      <div className="mb-4 flex items-center gap-3">
        {result.compliant ? (
          <CheckCircle size={32} className="text-green-400" />
        ) : (
          <XCircle size={32} className="text-red-400" />
        )}
        <div>
          <h3 className="text-lg font-semibold">
            {result.compliant ? "Compliant" : "Defects Found"}
          </h3>
          <p className="text-sm text-gray-400">
            Confidence: {result.confidence}
          </p>
        </div>
      </div>

      {/* Summary */}
      <p className="mb-4 text-gray-300">{result.summary}</p>

      {/* Defects */}
      {result.defects.length > 0 && (
        <div className="mb-4 space-y-2">
          <h4 className="text-sm font-medium text-gray-400">Issues</h4>
          {result.defects.map((defect: Defect, i: number) => (
            <div key={i} className="rounded-xl bg-buddy-dark p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium">{defect.issue}</p>
                <SeverityBadge severity={defect.severity} />
              </div>
              <p className="mt-1 text-xs text-gray-400">
                Required: {defect.requirement}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Expandable details */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between text-sm text-gray-400"
      >
        <span>Full details & standards</span>
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {expanded && (
        <div className="mt-3 space-y-3">
          <p className="text-sm text-gray-300">{result.details}</p>

          {result.relevantStandards.length > 0 && (
            <div>
              <h4 className="mb-1 text-sm font-medium text-gray-400">
                Relevant Standards
              </h4>
              {result.relevantStandards.map((std: Standard, i: number) => (
                <div key={i} className="text-xs text-gray-400">
                  <span className="font-medium text-primary-400">
                    {std.code}
                  </span>{" "}
                  — {std.title} (Clause {std.clause})
                </div>
              ))}
            </div>
          )}

          {result.recommendations.length > 0 && (
            <div>
              <h4 className="mb-1 text-sm font-medium text-gray-400">
                Recommendations
              </h4>
              <ul className="list-inside list-disc text-sm text-gray-300">
                {result.recommendations.map((rec: string, i: number) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

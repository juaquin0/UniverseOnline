import { Book, Video, Box } from "lucide-react";
import { Hint, Resource } from "@shared/schema";

interface HintSectionProps {
  hints: Hint[];
  resources: Resource[];
}

const HintSection: React.FC<HintSectionProps> = ({ hints, resources }) => {
  if (hints.length === 0 && resources.length === 0) {
    return (
      <div className="mt-4 border rounded-md border-warning-light p-4 bg-warning-50">
        <p className="text-neutral-700">No hints available for this question yet.</p>
      </div>
    );
  }

  return (
    <div className="mt-4 border rounded-md border-warning-light p-4 bg-warning-50">
      {hints.length > 0 && (
        <>
          <h4 className="font-medium text-neutral-800 mb-2">Textbook References:</h4>
          <ul className="space-y-2">
            {hints.map((hint) => (
              <li key={hint.id} className="text-sm">
                <div className="flex items-start">
                  <div className="flex-shrink-0 mt-0.5">
                    <Book className="h-5 w-5 text-warning" />
                  </div>
                  <div className="ml-3">
                    <p className="font-medium">{hint.textbookTitle}</p>
                    <p className="text-neutral-600">
                      {hint.textbookChapter} - {hint.textbookSection}
                    </p>
                    {hint.link && (
                      <a
                        href={hint.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary-dark font-medium text-sm mt-1 inline-block"
                      >
                        View Reference
                      </a>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {resources.length > 0 && (
        <div className={`${hints.length > 0 ? "mt-4 pt-4 border-t border-warning-200" : ""}`}>
          <h4 className="font-medium text-neutral-800 mb-2">Interactive Resources:</h4>
          <ul className="space-y-2">
            {resources.map((resource) => (
              <li key={resource.id} className="text-sm">
                <div className="flex items-start">
                  <div className="flex-shrink-0 mt-0.5">
                    {resource.type === "video" ? (
                      <Video className="h-5 w-5 text-secondary" />
                    ) : (
                      <Box className="h-5 w-5 text-accent" />
                    )}
                  </div>
                  <div className="ml-3">
                    <p className="font-medium">{resource.title}</p>
                    {resource.description && (
                      <p className="text-neutral-600">{resource.description}</p>
                    )}
                    {resource.duration && (
                      <p className="text-neutral-600">Duration: {resource.duration}</p>
                    )}
                    {resource.link && (
                      <a
                        href={resource.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary-dark font-medium text-sm mt-1 inline-block"
                      >
                        {resource.type === "video" ? "Watch Video" : "Open Viewer"}
                      </a>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default HintSection;

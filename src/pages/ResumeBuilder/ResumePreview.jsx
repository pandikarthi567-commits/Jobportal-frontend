import React from "react";
import TemplateClassic from "./templates/TemplateClassic";
import TemplateModern from "./templates/TemplateModern";
import TemplateMinimal from "./templates/TemplateMinimal";

const ResumePreview = ({ templateId, data }) => {
  switch (templateId) {
    case "modern":
      return <TemplateModern data={data} />;
    case "minimal":
      return <TemplateMinimal data={data} />;
    case "classic":
    default:
      return <TemplateClassic data={data} />;
  }
};

export default ResumePreview;
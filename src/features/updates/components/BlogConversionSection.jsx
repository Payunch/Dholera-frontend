"use client";

import React, { useState } from "react";
import { BlogPropertyMatches } from "./BlogPropertyMatches";
import { BlogBuyerEnquiry } from "./BlogBuyerEnquiry";

export function BlogConversionSection({
  blogSlug = "",
  blogTitle = "",
  blogTags = "",
  lang = "en",
}) {
  const [selectedProject, setSelectedProject] = useState(null);

  const handleSelectProject = (project) => {
    setSelectedProject(project);
    if (typeof document !== "undefined") {
      const target = document.getElementById("blog-buyer-enquiry");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <>
      <BlogPropertyMatches
        blogSlug={blogSlug}
        blogTitle={blogTitle}
        blogTags={blogTags}
        onSelectProject={handleSelectProject}
      />
      <BlogBuyerEnquiry
        blogSlug={blogSlug}
        blogTitle={blogTitle}
        lang={lang}
        selectedProject={selectedProject}
      />
    </>
  );
}

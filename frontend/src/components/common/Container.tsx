import React from "react";

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "article" | "header";
}

/**
 * Standard layout container enforcing consistent horizontal bounds and padding
 * across all pages in the site shell.
 */
export default function Container({
  children,
  className = "",
  as: Component = "div",
}: ContainerProps) {
  return (
    <Component className={`max-w-7xl mx-auto px-6 md:px-10 ${className}`}>
      {children}
    </Component>
  );
}

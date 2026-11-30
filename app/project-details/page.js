
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";

export default function ProjectDetail() {
  const [project, setProject] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");

    if (!id) {
      setError("No project ID was provided.");
      return;
    }

    api
      .get(`/projects/${id}`)
      .then((res) => {
        setProject(res.data.data || res.data);
      })
      .catch((err) => {
        setError(err.response?.data?.message || err.message);
      });
  }, []);

  return (
    <section className="section-stack py-6">
      <div className="space-y-3">
        <p className="eyebrow">Projects</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">
          Project details
        </h1>
      </div>

      <div>
        <Link
          href="/projects"
          className="button-secondary hover:border-slate-400 hover:bg-white"
        >
          &larr; Back to projects
        </Link>
      </div>

      {error ? (
        <p className="text-sm text-rose-700">{error}</p>
      ) : !project ? (
        <p>Loading project...</p>
      ) : (
        <article className="surface-card rounded-[1rem] p-6 md:p-8">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
            {project.name}
          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-600">
            {project.description || "No description"}
          </p>

          <dl className="mt-6">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Project ID
            </dt>
            <dd className="mt-2 font-mono text-sm">{project.id}</dd>
          </dl>
        </article>
      )}
    </section>
  );
}

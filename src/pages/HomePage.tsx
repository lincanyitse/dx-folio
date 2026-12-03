import { useEffect, useState } from 'react'
import { dataSource } from '../data'
import type { Resume } from '../data/types'
import { SeoHead } from '../components/SeoHead'

export function HomePage() {
  const [resume, setResume] = useState<Resume | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    dataSource
      .getResume()
      .then(setResume)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : String(err)))
  }, [])

  if (error) {
    return <p className="text-red-600">加载失败：{error}</p>
  }

  if (!resume) {
    return <p className="text-neutral-500">加载中…</p>
  }

  return (
    <div>
      <SeoHead
        title={`${resume.name} · ${resume.title}`}
        description={resume.summary}
      />

      <section className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 mb-2">
          {resume.name}
        </h1>
        <p className="text-lg text-neutral-600 mb-4">{resume.title}</p>
        <p className="leading-relaxed text-neutral-700 whitespace-pre-line">{resume.summary}</p>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-semibold text-neutral-900 mb-3">技能</h2>
        <div className="flex flex-wrap gap-2">
          {resume.skills.map((skill) => (
            <span
              key={skill}
              className="text-sm px-2.5 py-1 rounded bg-neutral-100 text-neutral-700"
            >
              {skill}
            </span>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-semibold text-neutral-900 mb-3">工作经历</h2>
        <ul className="space-y-5">
          {resume.experience.map((item) => (
            <li key={`${item.company}-${item.period}`} className="border-l-2 border-neutral-200 pl-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-neutral-900">
                  {item.company} · {item.role}
                </span>
                <span className="text-sm text-neutral-500">{item.period}</span>
              </div>
              <p className="text-sm text-neutral-700 leading-relaxed mt-1">{item.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-semibold text-neutral-900 mb-3">项目</h2>
        <ul className="space-y-4">
          {resume.projects.map((project) => (
            <li key={project.name}>
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-blue-600 hover:underline"
              >
                {project.name}
              </a>
              <p className="text-sm text-neutral-700 leading-relaxed mt-1">{project.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-neutral-900 mb-3">联系方式</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          {Object.entries(resume.contacts).map(([key, value]) => (
            <div key={key} className="flex gap-2">
              <dt className="text-neutral-500 min-w-16">{key}</dt>
              <dd className="text-neutral-800 break-all">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}

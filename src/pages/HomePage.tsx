import { useLoaderData } from 'react-router-dom'
import type { Resume } from '../data/types'
import { SeoHead } from '../components/SeoHead'

export function HomePage() {
  const resume = useLoaderData() as Resume

  return (
    <div>
      <SeoHead
        title={`${resume.name} · ${resume.title}`}
        fullTitle
        description={resume.summary}
        ogImage="/og/default.png"
      />

      <section className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-strong mb-2">{resume.name}</h1>
        <p className="text-lg text-neutral-600 dark:text-neutral-400 mb-4">{resume.title}</p>
        <p className="leading-relaxed text-body whitespace-pre-line">{resume.summary}</p>
      </section>

      <section className="mb-10">
        <h2 className="section-title">技能</h2>
        <div className="flex flex-wrap gap-2">
          {resume.skills.map((skill) => (
            <span key={skill} className="tag-chip">
              {skill}
            </span>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="section-title">工作经历</h2>
        <ul className="space-y-5">
          {resume.experience.map((item) => (
            <li key={`${item.company}-${item.period}`} className="border-l-2 border-line pl-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-strong">
                  {item.company} · {item.role}
                </span>
                <span className="text-sm text-muted">{item.period}</span>
              </div>
              <p className="text-sm text-body leading-relaxed mt-1">{item.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="section-title">项目</h2>
        <ul className="space-y-4">
          {resume.projects.map((project) => (
            <li key={project.name}>
              {project.link ? (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {project.name}
                </a>
              ) : (
                <span className="font-medium text-strong">{project.name}</span>
              )}
              <p className="text-sm text-body leading-relaxed mt-1">{project.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="section-title">联系方式</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          {Object.entries(resume.contacts).map(([key, value]) => (
            <div key={key} className="flex gap-2">
              <dt className="text-muted min-w-16">{key}</dt>
              <dd className="text-neutral-800 dark:text-neutral-200 break-all">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}

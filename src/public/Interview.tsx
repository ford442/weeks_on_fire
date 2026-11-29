import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

import { interview } from './interview';

export default function Interview() {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-300">
        An interview
      </p>
      <h1 className="mt-2 text-4xl font-black text-white sm:text-5xl">The Capital W</h1>
      <p className="mt-4 max-w-2xl text-lg text-zinc-300">
        The first letter of the title, asked a few questions. It answers.
      </p>

      <dl className="mt-10 space-y-8">
        {interview.map((item, i) => (
          <div key={item.q}>
            <dt className="text-sm font-semibold uppercase tracking-[0.15em] text-fuchsia-300">
              {item.q}
            </dt>
            <dd
              className={`mt-2 border-l-2 border-orange-400/60 pl-3 text-lg text-orange-100 ${
                reducedMotion ? '' : 'animate-[interview-fade-in_1s_ease-out_both]'
              }`}
              style={reducedMotion ? undefined : { animationDelay: `${i * 0.6}s` }}
            >
              {item.a}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// Teaching text and sources. Correct answers sit at index 0 here and are shuffled on screen.
export const WHY = ['Every point on a single strip sits at one depth.', 'Every horizontal strip here has the same width.', 'Every horizontal strip carries an equal force.', 'Water can only push in a horizontal direction.'];
export const CONF = ['Guessing', 'Fairly sure', 'Very sure'];
export const HINT = {
  s: ['Put the probe at the top edge of the gate. How far below the water surface is it? What is x there on your axis?', 'Depth is always measured from the water surface. Check your formula at the top edge and at the bottom edge against the probe.'],
  w: ['How much does the width change for each meter you move along the gate?', 'Two readings fix a straight line. Write the width at x = 0 on your axis, then add the change per meter times x.'],
  l: ['Which points on your axis touch the gate, and which touch only concrete?', 'The limits are the x values at the two edges of the gate, smaller one first.'],
};
const L = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
export const U = { book: 'https://openstax.org/books/calculus-volume-2/pages/2-5-physical-applications', acc: 'https://openstax.org/books/calculus-volume-2/pages/1-introduction', lic: 'https://creativecommons.org/licenses/by-nc-sa/4.0/', ecd: 'https://doi.org/10.1002/j.2333-8504.2003.tb01908.x', kpi: 'https://arxiv.org/abs/2607.11382', site: 'https://weteachwithai.com/vibe-coding/' };
export const HOW = `
<h2 id="mh" tabindex="-1">How a website sim could work as an exam</h2>
<p>Start with what you want to claim about a student. Then ask what the student would have to do for you to believe it. This is the logic of evidence-centered design (${L('Mislevy, Almond and Lukas, 2003', U.ecd)}).</p>
<table><thead><tr><th>The claim</th><th>What the student does here</th><th>What counts as evidence</th></tr></thead><tbody>
<tr><td>Can model a physical load as an integral</td><td>Measures the gate with a probe, chooses an axis, types the integral</td><td>Any correct form on any axis earns full credit</td></tr>
<tr><td>Understands what each piece means</td><td>Predicts the new force after the water rises and marks what changes in the integral</td><td>The right marks depend on the student's own axis</td></tr>
<tr><td>Can judge someone else's work</td><td>Audits another engineer's setup, which is sometimes correct</td><td>Finding the fault, repairing it, saying what would happen to the gate</td></tr>
<tr><td>Can explain it</td><td>Writes to a contractor who wants to use a shortcut</td><td>Read by the instructor with a rubric</td></tr>
</tbody></table>
<h3>What makes it an exam and not a quiz</h3>
<ul><li><b>Work, not choices.</b> More than half of the points come from what the student types. Expressions are read for mathematical equivalence.</li>
<li><b>A version for each student.</b> More than a million versions. The exam code rebuilds the exact version and its key.</li>
<li><b>No feedback until the end.</b> Parts lock as the student moves on, because later parts could give away earlier ones.</li>
<li><b>A record.</b> The instructor sees times, probe readings, confidence and the likely source of each error.</li>
<li><b>A follow-up.</b> The page writes three oral questions from the student's own answers.</li></ul>
<h3>What this page cannot do</h3>
<ul><li>It is not secure. The answer key and the scoring run in the browser, where a student or an AI agent could read them.</li>
<li>It does not know who is typing or what else is on the desk.</li>
<li>One short task is thin evidence. The reliability of this exam has not been studied. For comparison, a step-by-step integration test scored for equivalence reached a Cronbach's alpha of 0.69, against 0.49 for the standard version. That came from 171 students at one university, in two groups that were not randomly assigned (${L('Bodnarchuk et al., preprint', U.kpi)}).</li></ul>
<h3>What a real deployment needs</h3>
<ol><li>Move the version generator, the key and the scoring to a server. The browser receives only the gate and sends only the answers.</li>
<li>Give it in a proctored room or testing center, on managed machines with a locked browser.</li>
<li>Connect it to the LMS for sign-in and grades.</li>
<li>Set extra time per student, and test the 3D view with keyboard and screen reader users. Offer a table of gate measurements as an equal alternative.</li>
<li>Pilot it. Check that versions are equally hard, and compare scores with an oral or written exam on the same skill.</li>
<li>Spend two minutes with a sample of students on the follow-up questions.</li></ol>`;
export const ABOUT = `
<h2 id="mh" tabindex="-1">About this demo</h2>
<p>Hold the Dam is a short faculty demo of one page that can coach or examine. Built with AI (Claude, Anthropic) for José Antonio Bowen, ${L('weteachwithai.com', U.site)}.</p>
<h3>What is real</h3><p>The method and the weight density of water (9800 N per cubic meter) follow Gilbert Strang and Edwin Herman, ${L('<i>Calculus Volume 2</i>, section 2.5', U.book)}, OpenStax, ${L('CC BY-NC-SA 4.0', U.lic)}. Access for free at ${L('openstax.org', U.acc)}. The gates, numbers, wording and graphics here are original. No text or figures from the book are reproduced. Not produced or endorsed by OpenStax.</p>
<h3>What is computed</h3><p>Every key comes from the gate's geometry when the page runs. The setups and scoring keys were checked against exact symbolic integration in a separate program.</p>
<h3>What is simplified</h3><p>The dam and its gates are invented. In the load test the gate is built for 10 percent more than the force the student calculated, and it fails if the true force is higher. The way it breaks and the flow of the water are animation, not a structural or fluid model. Real gate design includes many loads and safety factors that are not here.</p>
<h3>Privacy</h3><p>No tracking. No accounts. Nothing typed here leaves the page.</p>`;
export const SAMPLE = { code: 'DEMO7', conf: { A: 2, B: 2, C: 1 }, text: 'Yes, that is fine. The middle of the gate is the average depth, so the pressure there is the average pressure. Average pressure times area gives the total force.' };

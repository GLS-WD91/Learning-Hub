import type { AppData, Edge, Resource, Status, SubjectId, TopicNode } from '../types'
import { SUBJECTS } from './subjects'

type Row = [id: string, label: string, short: string, status: Status, notes: string, links?: [string, string][]]

const TOPICS: Record<SubjectId, Row[]> = {
  math: [
    ['math-arithmetic', 'Arithmetic & fractions', 'Arithmetic', 'next', 'Fractions, ratios, and percent. You already use these on a consistency test and a position size. Make them fast.', [['Khan Academy · Arithmetic', 'https://www.khanacademy.org/math/arithmetic']]],
    ['math-algebra', 'Algebra', 'Algebra', 'next', 'Solving for the unknown. Most applied math is rearranging a formula until the thing you care about is alone.'],
    ['math-functions', 'Functions & graphs', 'Functions', 'next', 'Input, output, graph. A price series and a pump curve are both functions.'],
    ['math-trig', 'Trigonometry', 'Trigonometry', 'next', 'Triangles and circles. Angles show up in a shot, a wave, and anything that rotates.'],
    ['math-exp', 'Exponentials & logs', 'Exponentials', 'next', 'Growth and decay. Half-life, compound interest, and how fast something approaches a limit.', [['3Blue1Brown · Calculus', 'https://www.3blue1brown.com/topics/calculus']]],
    ['math-derivatives', 'Derivatives', 'Derivatives', 'next', 'The slope at one moment, not the average over an hour. Every rate on the mill is this idea.', [['Khan Academy · Calculus', 'https://www.khanacademy.org/math/calculus-1']]],
    ['math-integrals', 'Integrals', 'Integrals', 'next', 'Adding the small pieces. Area under a curve, total flow over a shift, accumulated volume.'],
    ['math-stats', 'Statistics & SPC', 'Statistics', 'next', 'Distributions, spread, and whether a sample still belongs to the process you think it does.', [['Khan Academy · Statistics', 'https://www.khanacademy.org/math/statistics-probability']]],
    ['math-probability', 'Probability', 'Probability', 'next', 'How likely, and how you update that when new information shows up.'],
  ],
  physics: [
    ['phys-units', 'Units & measurement', 'Units', 'learning', 'Every number on the mill has a unit. Cancel them on paper before you trust the result.'],
    ['phys-kinematics', 'Kinematics', 'Kinematics', 'next', 'Position, velocity, acceleration. The language for anything that moves.'],
    ['phys-forces', 'Forces', 'Forces', 'next', 'What changes the motion, and what is only along for the ride.'],
    ['phys-energy', 'Energy & work', 'Energy', 'next', 'Work, heat, and the fact that it has to balance. Steam is not a metaphor here.'],
    ['phys-projectile', 'Projectile motion & drag', 'Projectile + drag', 'next', 'A body in flight with gravity and drag. The vacuum parabola is only the first sketch.', [['Khan Academy · Physics', 'https://www.khanacademy.org/science/physics']]],
    ['phys-flow', 'Fluid flow & rates', 'Fluid flow', 'learning', 'Rate in, rate out, and what accumulates. A derivative with valves on it.'],
    ['phys-heat', 'Heat & mass transfer', 'Heat & mass', 'learning', 'Temperature difference drives heat. Concentration difference drives mass. Dryers live here.', [['Khan Academy · Physics', 'https://www.khanacademy.org/science/physics']]],
    ['phys-waves', 'Waves', 'Waves', 'next', 'Frequency, wavelength, amplitude. Sound, water, and radio are the same picture.'],
    ['phys-em', 'Electromagnetism', 'EM fields', 'next', 'Electric and magnetic fields making a wave that leaves the antenna.'],
  ],
  engineering: [
    ['eng-sheets', 'Spreadsheets for engineering', 'Spreadsheets', 'learning', 'A spreadsheet is a lab notebook that calculates. Build one around a real shift problem.'],
    ['eng-units', 'Dimensional analysis', 'Unit checks', 'learning', 'If the units do not survive the formula, the formula is wrong. Check that before the arithmetic.'],
    ['eng-python', 'Python basics', 'Python', 'next', 'The step after sheets, when the log has more rows than you want to scroll.', [['Python tutorial', 'https://docs.python.org/3/tutorial/']]],
    ['eng-charts', 'Data & charts', 'Charts', 'next', 'A chart is an argument. Title it with the claim, not with "Chart 1".'],
    ['eng-control', 'Process control', 'Process control', 'next', 'Setpoint, error, response. Notice when a loop is hunting instead of holding.'],
    ['eng-numerical', 'Numerical methods', 'Numerics', 'next', 'When the calculus has no clean answer, approximate it and know the size of the error.'],
  ],
  mill: [
    ['mill-chips', 'Chip handling', 'Chip handling', 'learning', 'Species, moisture, size distribution, and what a bad chip does downstream.'],
    ['mill-kraft', 'Kraft process', 'Kraft process', 'learning', 'White liquor, cook, wash. Know what each stage is trying to remove or protect.', [['TAPPI', 'https://www.tappi.org/']]],
    ['mill-dryers', 'Pulp dryers', 'Pulp dryers', 'learning', 'Steam in, water out, moisture target on the sheet. The dryer is a heat and mass problem you stand next to.'],
    ['mill-mass', 'Mass balance', 'Mass balance', 'learning', 'Draw a box. Write what enters and what leaves. The difference is accumulation, or a mistake.'],
    ['mill-liquor', 'Liquor cycle', 'Liquor cycle', 'learning', 'Black liquor out, recovery, white liquor back. The loop is the process.'],
    ['mill-shift', 'Shift leadership', 'Shift lead', 'learning', 'The job is the next crew’s starting conditions, not heroics at the end of yours.'],
    ['mill-safety', 'Mill safety', 'Mill safety', 'known', 'Lockout, permits, and the right to stop a job. This one is not a guess.'],
    ['mill-spc', 'Floor SPC', 'Floor SPC', 'next', 'A control chart on a quality test. Look for drift before the spec limit makes the call for you.'],
  ],
  trading: [
    ['tr-price', 'Price action', 'Price action', 'known', 'Structure, swings, and where the auction is accepting or rejecting price.'],
    ['tr-vwap', 'VWAP & AVWAP', 'VWAP & AVWAP', 'known', 'The session’s volume-weighted fair price, and an anchored VWAP when a new event should reset the average.', [['Investopedia · VWAP', 'https://www.investopedia.com/terms/v/vwap.asp']]],
    ['tr-vp', 'Volume profile & POC', 'Volume profile', 'known', 'Volume at price, the value area, and the point of control. A distribution of where business was done.', [['Investopedia · Volume', 'https://www.investopedia.com/terms/v/volume.asp']]],
    ['tr-rvol', 'Relative volume', 'Relative volume', 'known', 'Is this bar unusually active for this time of day, or just loud in your head?'],
    ['tr-cvd', 'Cumulative volume delta', 'CVD', 'learning', 'Who is aggressing, and is price agreeing with them?'],
    ['tr-fib', 'Fibonacci', 'Fibonacci', 'learning', 'A map of pullbacks. Use it with structure, not as a religion.', [['Investopedia · Fibonacci', 'https://www.investopedia.com/terms/f/fibonacciretracement.asp']]],
    ['tr-camarilla', 'Camarilla pivots', 'Camarilla', 'learning', 'A pivot set for the session range. Know the levels you actually trade and ignore the rest.'],
    ['tr-mfi', 'Money flow index', 'MFI', 'learning', 'A volume-weighted oscillator. Overbought means little without location.', [['Investopedia · MFI', 'https://www.investopedia.com/terms/m/mfi.asp']]],
    ['tr-cmf', 'Chaikin money flow', 'CMF', 'learning', 'Where the close sits inside the bar, weighted by volume.'],
    ['tr-klinger', 'Klinger oscillator', 'Klinger', 'next', 'Longer-lens volume pressure. Learn it after MFI and CMF feel familiar.'],
    ['tr-paper', 'Paper trading process', 'Paper process', 'learning', 'Setup, invalidation, size, and a review the same day. Paper until that routine is dull.', [['TradingView', 'https://www.tradingview.com/']]],
    ['tr-risk', 'Risk per trade', 'Risk / trade', 'learning', 'How much one idea can lose. Decide it before the entry, not during it.'],
  ],
  options: [
    ['opt-calls', 'Calls & puts', 'Calls & puts', 'learning', 'The right to buy, the right to sell, and what you actually own when you say you are long a call.', [['Options education', 'https://www.optionseducation.org/']]],
    ['opt-l1', 'Level 1 strategies', 'Level 1', 'learning', 'Covered calls, cash-secured puts, protective puts. A defined job, not a pile of contracts.'],
    ['opt-l2', 'Level 2 strategies', 'Level 2', 'next', 'Spreads. A second leg changes the risk, the cost, and the Greeks together.'],
    ['opt-delta', 'Delta', 'Delta', 'learning', 'How much the option price moves when the underlying moves one point. It is a slope.', [['Investopedia · Delta', 'https://www.investopedia.com/terms/d/delta.asp']]],
    ['opt-gamma', 'Gamma', 'Gamma', 'next', 'How fast delta changes. Highest near the money and close to expiration. This is the part that speeds up.'],
    ['opt-theta', 'Theta', 'Theta', 'learning', 'What the option gives up to time if nothing else changes. You pay it or you collect it.'],
    ['opt-vega', 'Vega', 'Vega', 'next', 'Sensitivity to implied volatility. Direction can be right and the position still wrong.'],
    ['opt-iv', 'Implied volatility', 'Implied vol', 'next', 'The volatility already priced in. Compare it with the volatility you think is real.'],
  ],
  finance: [
    ['fin-compound', 'Compounding', 'Compounding', 'next', 'Interest on interest. The exponent is time, and time is the part you cannot rush.', [['Investopedia · Compounding', 'https://www.investopedia.com/terms/c/compounding.asp']]],
    ['fin-tvm', 'Time value of money', 'Time value', 'next', 'A dollar later is not a dollar now. A discount rate is that sentence with a job.'],
    ['fin-expect', 'Expectancy', 'Expectancy', 'learning', 'Average result per try. Win rate, average win, average loss. If it is negative, size will not save it.'],
    ['fin-ruin', 'Risk of ruin', 'Risk of ruin', 'next', 'The chance of going broke before the edge shows up. This is why size sits under expectancy.'],
    ['fin-rates', 'Rates & inflation', 'Rates & CPI', 'next', 'What policy and inflation are doing to the discount rate, the dollar, and multiples.'],
    ['fin-micro', 'Microeconomics', 'Microeconomics', 'next', 'Supply, demand, and incentives. Enough to stop treating a price as a personality.'],
    ['fin-feng', 'Financial engineering', 'Fin. engineering', 'next', 'Math describing contracts and risk. You are laying a foundation, not interviewing for a desk.'],
  ],
  ham: [
    ['ham-tech', 'Technician license', 'Technician', 'learning', 'The question pool, the rules, and a radio you can actually operate. Put an exam date on the calendar.', [['ARRL · Getting licensed', 'https://www.arrl.org/getting-licensed']]],
    ['ham-bands', 'Band plan', 'Band plan', 'next', 'Which frequencies you may use, and which modes, once the license is in your hand.'],
    ['ham-antennas', 'Antennas', 'Antennas', 'next', 'Length, height, feedline, and a match. The antenna is the system. The radio is the appliance.'],
    ['ham-prop', 'Propagation', 'Propagation', 'next', 'Ground wave, skywave, line of sight. The band you pick depends on the hour and the weather.'],
    ['ham-repeaters', 'Repeaters & nets', 'Repeaters', 'next', 'Offset, tone, and the Maine nets worth showing up for.'],
    ['ham-emcomm', 'Emergency comms', 'Emcomm', 'learning', 'Power, a simple antenna, a message form, and the discipline to pass traffic without chatter.', [['ARRL · Emcomm', 'https://www.arrl.org/public-service']]],
    ['ham-etiquette', 'On-air etiquette', 'Etiquette', 'next', 'Listen first. Identify. Leave space. The hobby runs on this more than on gear.'],
  ],
  field: [
    ['field-safety', 'Firearm safety', 'Firearm safety', 'known', 'Muzzle, finger, and what is behind the target. Non-negotiable, including with the kids in the house.'],
    ['field-pistol', 'Pistol fundamentals', 'Pistol', 'learning', 'Grip, sights, trigger, and a group you can explain. Slow hits before fast misses.'],
    ['field-precision', 'Long-range precision', 'Precision rifle', 'learning', 'Position, natural point of aim, and reading the shot instead of chasing the last click.'],
    ['field-ballistics', 'External ballistics', 'Ballistics', 'learning', 'Muzzle velocity, ballistic coefficient, drag, and the drop at the distances you actually shoot.'],
    ['field-zero', 'Zero & dope', 'Zero & dope', 'learning', 'A zero at a known distance and a card you trust because you shot it.'],
    ['field-smith', 'Gunsmithing basics', 'Gunsmithing', 'next', 'How the gun goes together, what a smith is for, and which parts you do not experiment on.'],
    ['field-hunt', 'Hunting', 'Hunting', 'learning', 'Maine seasons, a clean shot, and the work after. Check the laws for the year you are in.', [['Maine IF&W · Hunting', 'https://www.maine.gov/ifw/hunting-trapping/index.html']]],
    ['field-fish', 'Fishing', 'Fishing', 'learning', 'Local species, seasons, and the habit of going. Paying attention matters more than the stringer.', [['Maine IF&W · Fishing', 'https://www.maine.gov/ifw/fishing-boating/fishing/index.html']]],
  ],
  homeschool: [
    ['home-rhythm', 'Daily rhythm', 'Daily rhythm', 'learning', 'A day the kids can predict. Short lessons, time outside, and a real end.'],
    ['home-reading', 'Reading together', 'Reading', 'learning', 'Read aloud. Let them read. Keep the books in the room you actually sit in.'],
    ['home-math', 'Math with the kids', 'Kid math', 'learning', 'Count real things. Cook. Measure. Your own math gets cleaner when you have to say it simply.'],
    ['home-nature', 'Nature study', 'Nature study', 'learning', 'Maine is the classroom: trees, tracks, ice, tide. Name what you see.'],
    ['home-explain', 'Explain it simply', 'Explain simply', 'learning', 'If the explanation needs fog, you do not have it yet. Try again in one sentence.'],
    ['home-plan', 'Lesson planning', 'Lesson plans', 'next', 'A week on one page. Leave room for a shift change or it will not survive contact.'],
  ],
}

const PREREQS: [string, string][] = [
  ['math-arithmetic', 'math-algebra'],
  ['math-algebra', 'math-functions'],
  ['math-functions', 'math-trig'],
  ['math-functions', 'math-exp'],
  ['math-functions', 'math-derivatives'],
  ['math-derivatives', 'math-integrals'],
  ['math-arithmetic', 'math-stats'],
  ['math-stats', 'math-probability'],
  ['phys-units', 'phys-kinematics'],
  ['phys-kinematics', 'phys-forces'],
  ['phys-forces', 'phys-energy'],
  ['phys-kinematics', 'phys-projectile'],
  ['phys-units', 'phys-flow'],
  ['phys-units', 'phys-heat'],
  ['phys-kinematics', 'phys-waves'],
  ['phys-waves', 'phys-em'],
  ['eng-sheets', 'eng-charts'],
  ['math-derivatives', 'eng-numerical'],
  ['phys-flow', 'eng-control'],
  ['mill-chips', 'mill-kraft'],
  ['mill-kraft', 'mill-dryers'],
  ['mill-mass', 'mill-liquor'],
  ['mill-kraft', 'mill-spc'],
  ['tr-price', 'tr-vwap'],
  ['tr-price', 'tr-vp'],
  ['tr-price', 'tr-fib'],
  ['tr-price', 'tr-camarilla'],
  ['tr-vp', 'tr-cvd'],
  ['tr-cmf', 'tr-klinger'],
  ['tr-price', 'tr-risk'],
  ['opt-calls', 'opt-l1'],
  ['opt-l1', 'opt-l2'],
  ['opt-calls', 'opt-delta'],
  ['opt-delta', 'opt-gamma'],
  ['opt-calls', 'opt-theta'],
  ['opt-calls', 'opt-vega'],
  ['opt-vega', 'opt-iv'],
  ['fin-compound', 'fin-tvm'],
  ['fin-expect', 'fin-ruin'],
  ['fin-expect', 'fin-feng'],
  ['fin-compound', 'fin-feng'],
  ['ham-tech', 'ham-bands'],
  ['ham-tech', 'ham-antennas'],
  ['ham-antennas', 'ham-prop'],
  ['ham-tech', 'ham-repeaters'],
  ['ham-tech', 'ham-etiquette'],
  ['field-safety', 'field-pistol'],
  ['field-safety', 'field-precision'],
  ['field-precision', 'field-zero'],
  ['field-safety', 'field-ballistics'],
  ['field-safety', 'field-smith'],
  ['field-safety', 'field-hunt'],
  ['home-rhythm', 'home-plan'],
]

const OVERLAPS: [string, string, string][] = [
  ['math-derivatives', 'phys-flow', 'A derivative is a rate of change. Liquor flow, chip feed, and evaporation are that idea with units attached.'],
  ['math-derivatives', 'opt-delta', 'Delta is the derivative of option price with respect to the underlying. Same slope, different units.'],
  ['math-derivatives', 'opt-gamma', 'Gamma is the next derivative: how fast delta itself is changing.'],
  ['phys-heat', 'mill-dryers', 'A pulp dryer is heat and mass transfer. Water leaves the sheet only as fast as heat arrives.'],
  ['math-stats', 'tr-vp', 'A volume profile is a distribution. The point of control is a mode. Read the shape, not one print.'],
  ['math-stats', 'mill-spc', 'Floor SPC and a market profile ask the same question: is this still the same process?'],
  ['phys-projectile', 'field-ballistics', 'External ballistics is projectile motion plus drag. A dope card is the trajectory you measured.'],
  ['mill-mass', 'mill-liquor', 'The liquor cycle has to close. What leaves in pulp, dregs, and the stack came from somewhere.'],
  ['phys-waves', 'ham-antennas', 'Antenna length is a fraction of a wavelength. The cut stops being a guess once you can see the wave.'],
  ['phys-em', 'ham-antennas', 'A radio wave is an electromagnetic field. Match, polarization, and gain all sit on that.'],
  ['math-exp', 'fin-compound', 'Compound growth is an exponential. The same curve shows up in decay, learning, and an account.'],
  ['phys-energy', 'mill-kraft', 'The kraft loop is an energy loop as much as a chemical one: steam in, evaporation, recovery.'],
  ['math-probability', 'fin-expect', 'Expectancy is probability times payoff. The same arithmetic decides a trade or a mill trial.'],
  ['eng-control', 'mill-kraft', 'A digester is a control loop. Hold the setpoint while the shift changes around it.'],
  ['math-arithmetic', 'home-math', 'Teaching a child number sense is a clean test of whether you actually have it.'],
]

function resources(links?: [string, string][]): Resource[] {
  return (links ?? []).map(([title, url], index) => ({
    id: `res-${index}-${url}`,
    title,
    url,
  }))
}

function buildNodes(): TopicNode[] {
  const me: TopicNode = {
    id: 'me',
    kind: 'me',
    subjectId: null,
    label: 'Me',
    short: 'Me',
    status: 'learning',
    notes:
      'Nathan Phelps. Pulp and tissue mill, Maine, rotating shifts. This map is a starting guess across the mill, a bachelor’s track in math and physics, markets, radio, the field, and homeschool. Edit any status that does not match where you actually are.',
    resources: [],
    order: 0,
  }

  const hubs: TopicNode[] = SUBJECTS.map((subject, order) => ({
    id: subject.id,
    kind: 'hub',
    subjectId: subject.id,
    label: subject.name,
    short: subject.mapLabel,
    status: 'learning',
    notes: subject.blurb,
    resources: [],
    order,
  }))

  const topics: TopicNode[] = []
  for (const subject of SUBJECTS) {
    TOPICS[subject.id].forEach((row, order) => {
      const [id, label, short, status, notes, links] = row
      topics.push({
        id,
        kind: 'topic',
        subjectId: subject.id,
        label,
        short,
        status,
        notes,
        resources: resources(links),
        order,
      })
    })
  }

  return [me, ...hubs, ...topics]
}

function buildEdges(): Edge[] {
  const edges: Edge[] = []
  for (const subject of SUBJECTS) {
    edges.push({ id: `h-${subject.id}`, from: 'me', to: subject.id, type: 'hierarchy' })
    for (const row of TOPICS[subject.id]) {
      edges.push({ id: `h-${row[0]}`, from: subject.id, to: row[0], type: 'hierarchy' })
    }
  }
  PREREQS.forEach(([from, to], index) => {
    edges.push({ id: `p-${index}-${from}-${to}`, from, to, type: 'prerequisite' })
  })
  OVERLAPS.forEach(([from, to, note], index) => {
    edges.push({ id: `o-${index}-${from}`, from, to, type: 'overlap', note })
  })
  return edges
}

export function createSeed(): AppData {
  return {
    version: 1,
    nodes: buildNodes(),
    edges: buildEdges(),
    logs: [],
    events: [],
    collapsed: [],
    settings: {
      theme: 'dark',
      dismissedHint: false,
      dismissedInstall: false,
    },
  }
}

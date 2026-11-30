// Neon Dojo — combo chains, cancels and counter-hit bonuses.
// A landed blow can cancel its recovery into the next move of its chain,
// so a read on the opponent turns into a real combo: punch into kick into
// uppercut, or any landed normal into a fireball. Counter hits — catching
// a foe mid-swing — deal half again as much damage, and long chains scale
// down a little so no single opening takes a whole health bar on its own.
const Combos = {
  // The chain each grounded move can cancel into once it has landed.
  // A Super is never a cancel: it only ever starts from neutral, on a
  // full meter, so it stays a commitment instead of a combo ender.
  CHAINS: {
    punch: ['kick', 'uppercut', 'special'],
    kick: ['uppercut', 'special'],
    uppercut: ['special'],
    special: [],
    super: [],
  },

  // Can `to` cancel out of `from` once `from` has landed?
  canCancel(from, to) {
    const chain = this.CHAINS[from];
    return !!chain && chain.includes(to);
  },

  // A counter hit — the defender was mid-swing — deals 50% extra damage.
  counterDamage(damage) {
    return Math.round(damage * 1.5);
  },

  // Damage scaling inside one combo: the first two hits deal full damage,
  // then each further hit loses 15%, so a long combo still hurts but a
  // single opening never takes a whole health bar.
  scaledDamage(damage, hitsInCombo) {
    if (hitsInCombo <= 2) return damage;
    return Math.max(1, Math.round(damage * Math.pow(0.85, hitsInCombo - 2)));
  },

  // The longest chain the combo counter tracks before it stops growing:
  // a fighter who keeps landing blows keeps the counter climbing.
  maxChain: 9,
};

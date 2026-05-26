/* Colombia visa wizard · decision tree + UI controller
 * Source data: ../data/visas.json (loaded at start for sanity check)
 * No build step. Vanilla JS. Mobile-first.
 */

(function () {
  'use strict';

  // ============================================================
  // QUESTIONS · the decision tree
  // ============================================================

  const QUESTIONS = {
    duration: {
      id: 'duration',
      text: 'How long do you plan to stay in Colombia?',
      options: [
        { key: 'A', value: 'under-90', label: 'Less than 90 days', sub: 'Tourist trip, vacation, short visit.' },
        { key: 'B', value: '90-180', label: '90 days to 6 months', sub: 'Extended visit, half a year or less.' },
        { key: 'C', value: '6m-2y', label: '6 months to 2 years', sub: 'Working remotely, studying, extended stay.' },
        { key: 'D', value: '2y-plus', label: 'More than 2 years', sub: 'Moving here, building a life.' },
        { key: 'E', value: 'permanent', label: 'I want permanent residency', sub: 'Long-term, including the path to citizenship.' }
      ]
    },
    reason: {
      id: 'reason',
      text: 'What is the main reason you want to be in Colombia?',
      options: [
        { key: 'A', value: 'tourism', label: 'Just visiting · tourism' },
        { key: 'B', value: 'remote-work', label: 'Remote work for a foreign company' },
        { key: 'C', value: 'pension', label: 'Living on retirement or pension income' },
        { key: 'D', value: 'passive', label: 'Living on investment or passive income' },
        { key: 'E', value: 'study', label: 'Studying at a Colombian institution' },
        { key: 'F', value: 'medical', label: 'Medical treatment in Colombia' },
        { key: 'G', value: 'family', label: 'Joining family in Colombia' },
        { key: 'H', value: 'colombian-job', label: 'Working for a Colombian company' },
        { key: 'I', value: 'real-estate', label: 'Investing in Colombian real estate' },
        { key: 'J', value: 'business', label: 'Short-term business or commercial activity' }
      ]
    },
    employment_type: {
      id: 'employment_type',
      text: 'How is your foreign income structured?',
      options: [
        { key: 'A', value: 'employee', label: 'Salaried employee (W-2 / T4) of a foreign company' },
        { key: 'B', value: 'contractor', label: 'Contractor or freelancer with foreign clients' }
      ]
    },
    income_remote: {
      id: 'income_remote',
      text: 'What is your monthly income from this source?',
      hint: '2026 thresholds: V Nomad needs 3x SMMLV (about USD 1,310). M Rentista needs 10x SMMLV (about USD 4,380).',
      options: [
        { key: 'A', value: 'over-rentista', label: 'More than USD 4,400 / month', sub: 'Above the M Rentista threshold (10x SMMLV).' },
        { key: 'B', value: 'mid-nomad', label: 'USD 1,300 to USD 4,400 / month', sub: 'Above V Nomad but below Rentista.' },
        { key: 'C', value: 'below-nomad', label: 'Less than USD 1,300 / month', sub: 'Below both thresholds.' }
      ]
    },
    long_stay_check: {
      id: 'long_stay_check',
      text: 'Are you planning to stay more than 2 years?',
      hint: 'The Nomad visa is not renewable past 2 years. If you plan to stay longer, Rentista is the better move because it builds toward residency.',
      options: [
        { key: 'A', value: 'yes', label: 'Yes, more than 2 years' },
        { key: 'B', value: 'no', label: 'No, 2 years or less' }
      ]
    },
    pension_source: {
      id: 'pension_source',
      text: 'What kind of retirement income do you have?',
      options: [
        { key: 'A', value: 'government', label: 'Government pension, military pension, or social security', sub: 'Official government-issued retirement benefit.' },
        { key: 'B', value: 'private', label: 'Private retirement (401(k), IRA, annuity, RRSP)', sub: 'Personal retirement account, not government-issued.' },
        { key: 'C', value: 'both', label: 'A mix of both' }
      ]
    },
    pension_amount: {
      id: 'pension_amount',
      text: 'What is your monthly pension or retirement income?',
      hint: '2026 threshold: M Pensionado needs 3x SMMLV (about USD 1,310). M Rentista (for private retirement income) needs 10x SMMLV (about USD 4,380).',
      options: [
        { key: 'A', value: 'over-rentista', label: 'More than USD 4,400 / month', sub: 'Qualifies for either Pensionado or Rentista.' },
        { key: 'B', value: 'mid-pensionado', label: 'USD 1,300 to USD 4,400 / month', sub: 'Qualifies for Pensionado (if government source).' },
        { key: 'C', value: 'below', label: 'Less than USD 1,300 / month', sub: 'Below the threshold.' }
      ]
    },
    passive_amount: {
      id: 'passive_amount',
      text: 'What is your monthly investment or passive income?',
      hint: '2026 threshold: M Rentista needs 10x SMMLV (about USD 4,380).',
      options: [
        { key: 'A', value: 'over-rentista', label: 'More than USD 4,400 / month' },
        { key: 'B', value: 'under-rentista', label: 'Less than USD 4,400 / month' }
      ]
    },
    family_relationship: {
      id: 'family_relationship',
      text: 'What is your relationship to the Colombian family member?',
      options: [
        { key: 'A', value: 'spouse', label: 'Spouse or registered civil partner (union marital de hecho)' },
        { key: 'B', value: 'parent-of-minor', label: 'Parent of a Colombian minor (child under 18)' },
        { key: 'C', value: 'parent-of-adult', label: 'Parent of a Colombian adult' },
        { key: 'D', value: 'other', label: 'Sibling, adult child of, or other relative' }
      ]
    },
    investment_amount: {
      id: 'investment_amount',
      text: 'How much are you planning to invest in Colombian property?',
      hint: '2026 thresholds: M Investor needs 350x SMMLV (about USD 153,000). A 650x SMMLV property (about USD 285,000) skips you straight to R.',
      options: [
        { key: 'A', value: 'over-r', label: 'More than USD 285,000', sub: 'Qualifies directly for R Resident.' },
        { key: 'B', value: 'over-m', label: 'USD 153,000 to USD 285,000', sub: 'Qualifies for M Investor.' },
        { key: 'C', value: 'under-m', label: 'Less than USD 153,000', sub: 'Below the threshold.' }
      ]
    }
  };

  // ============================================================
  // ROUTING · maps answers to a visa recommendation
  // ============================================================

  function route(answers) {
    const { duration, reason } = answers;

    // PIP-5 (tourism, short stay)
    if (reason === 'tourism' && (duration === 'under-90' || duration === '90-180')) {
      return { visa: 'pip5', note: duration === '90-180' ? 'With the PIP-5 extension (90 additional days) at Migracion Colombia.' : null };
    }

    if (reason === 'business') {
      return { visa: 'v-business' };
    }

    if (reason === 'study') {
      return { visa: 'v-student' };
    }

    if (reason === 'medical') {
      return { visa: 'v-medical' };
    }

    if (reason === 'colombian-job') {
      return { visa: 'm-work' };
    }

    // Remote work logic
    if (reason === 'remote-work') {
      const { employment_type, income_remote, long_stay_check } = answers;

      if (income_remote === 'below-nomad') {
        return { visa: null, message: 'Your income is below the Nomad and Rentista thresholds. You may still qualify under another category, or you could increase your earnings before applying.' };
      }

      // High income · Rentista preferred if contractor or long stay
      if (income_remote === 'over-rentista') {
        if (employment_type === 'contractor') {
          return { visa: 'm-rentista', note: 'Rentista is the right fit for contractor income at this level. It builds to residency.' };
        }
        // Employee with high income
        if (long_stay_check === 'yes' || duration === '2y-plus' || duration === 'permanent') {
          return { visa: 'm-rentista', note: 'At this income level and timeline, Rentista is preferred over Nomad because it builds to residency. Talk to your accountant about structuring your foreign salary as contractor income to qualify cleanly.' };
        }
        return { visa: 'v-nomad', note: 'Nomad works for under 2 years. If you stay longer, consider switching to Rentista (your accountant can help with the income-source structure).' };
      }

      // Mid income (between nomad and rentista)
      if (income_remote === 'mid-nomad') {
        if (long_stay_check === 'yes' || duration === '2y-plus' || duration === 'permanent') {
          return { visa: 'v-nomad', note: 'Your income qualifies for Nomad. But Nomad is a dead end past 2 years. To stay longer, you would need to raise your income to the Rentista threshold (about USD 4,400/month) or switch to another visa class.' };
        }
        return { visa: 'v-nomad' };
      }
    }

    // Pension logic
    if (reason === 'pension') {
      const { pension_source, pension_amount } = answers;
      if (pension_amount === 'below') {
        return { visa: null, message: 'Your pension is below the M Pensionado threshold (3x SMMLV, about USD 1,310 / month). You may qualify under M Rentista if you have other passive income, or under M Partner / M Parent if you have Colombian family.' };
      }
      if (pension_source === 'government') {
        return { visa: 'm-pensionado' };
      }
      if (pension_source === 'private') {
        if (pension_amount === 'over-rentista') {
          return { visa: 'm-rentista', note: 'Private retirement income (401(k), IRA, RRSP) routes to Rentista, not Pensionado. Pensionado is only for government-issued pensions.' };
        }
        return { visa: null, message: 'Private retirement income (401(k), IRA, RRSP) does not qualify for Pensionado · that is government-pensions only. For Rentista, you need 10x SMMLV (about USD 4,380/month). Talk to an attorney about other options.' };
      }
      if (pension_source === 'both') {
        return { visa: 'm-pensionado', note: 'If your government pension alone meets the 3x SMMLV floor, Pensionado is the easier path. If not, combine sources under Rentista.' };
      }
    }

    // Passive income / investor income
    if (reason === 'passive') {
      const { passive_amount } = answers;
      if (passive_amount === 'over-rentista') {
        return { visa: 'm-rentista' };
      }
      return { visa: null, message: 'Your passive income is below the M Rentista threshold (10x SMMLV, about USD 4,380/month). You may need to wait until your income grows, or look at other paths (M Investor via real estate, M Partner if Colombian spouse, etc.).' };
    }

    // Family
    if (reason === 'family') {
      const { family_relationship } = answers;
      if (family_relationship === 'spouse') return { visa: 'm-partner' };
      if (family_relationship === 'parent-of-minor') return { visa: 'm-parent', note: 'As the parent of a Colombian minor, you may also qualify for R directly. Discuss with your attorney.' };
      if (family_relationship === 'parent-of-adult') return { visa: 'm-parent' };
      if (family_relationship === 'other') {
        return { visa: null, message: 'Siblings, adult children of Colombians, and other relatives do not have a dedicated family-based visa. You will likely need to qualify under another category (Rentista, Pensionado, Nomad, Work) or go through a different path. Talk to an attorney.' };
      }
    }

    // Real estate investment
    if (reason === 'real-estate') {
      const { investment_amount } = answers;
      if (investment_amount === 'over-r') return { visa: 'r-resident', note: 'A property purchase at 650x SMMLV or more qualifies you for R directly, skipping the M Investor step.' };
      if (investment_amount === 'over-m') return { visa: 'm-investor' };
      return { visa: null, message: 'Your planned investment is below the M Investor threshold (350x SMMLV, about USD 153,000). Consider buying a property at or above the threshold, or qualify under another category.' };
    }

    // Fallback
    return { visa: null, message: 'Based on your answers, the path forward is not obvious. Talk to an immigration attorney about your specific situation.' };
  }

  // ============================================================
  // FLOW · decides which question comes next
  // ============================================================

  function nextQuestion(answers) {
    if (!answers.duration) return 'duration';
    if (!answers.reason) return 'reason';

    if (answers.reason === 'remote-work') {
      if (!answers.employment_type) return 'employment_type';
      if (!answers.income_remote) return 'income_remote';
      if (answers.income_remote !== 'below-nomad' && !answers.long_stay_check && answers.duration !== '2y-plus' && answers.duration !== 'permanent') {
        return 'long_stay_check';
      }
    }

    if (answers.reason === 'pension') {
      if (!answers.pension_source) return 'pension_source';
      if (!answers.pension_amount) return 'pension_amount';
    }

    if (answers.reason === 'passive') {
      if (!answers.passive_amount) return 'passive_amount';
    }

    if (answers.reason === 'family') {
      if (!answers.family_relationship) return 'family_relationship';
    }

    if (answers.reason === 'real-estate') {
      if (!answers.investment_amount) return 'investment_amount';
    }

    return null; // done
  }

  // ============================================================
  // STATE
  // ============================================================

  const state = {
    answers: {},
    history: [],
    currentQuestion: null
  };

  // ============================================================
  // UI · rendering
  // ============================================================

  const $ = (sel) => document.querySelector(sel);
  const cardEl = () => $('.wizard-card');
  const progressFill = () => $('.wizard-progress-bar-fill');
  const progressText = () => $('.wizard-progress-text');

  // Estimate progress based on which branch we are on
  function estimateProgress(answers) {
    let total = 2; // duration + reason are always asked
    if (answers.reason === 'remote-work') total += 3;
    if (answers.reason === 'pension') total += 2;
    if (answers.reason === 'passive') total += 1;
    if (answers.reason === 'family') total += 1;
    if (answers.reason === 'real-estate') total += 1;

    const asked = Object.keys(answers).length;
    return Math.min(100, Math.round((asked / total) * 100));
  }

  function renderQuestion(qId) {
    const q = QUESTIONS[qId];
    if (!q) return;

    const card = cardEl();
    if (!card) return;

    state.currentQuestion = qId;

    const progressPct = estimateProgress(state.answers);
    const totalQ = (function () {
      let total = 2;
      if (state.answers.reason === 'remote-work') total += 3;
      if (state.answers.reason === 'pension') total += 2;
      if (state.answers.reason === 'passive') total += 1;
      if (state.answers.reason === 'family') total += 1;
      if (state.answers.reason === 'real-estate') total += 1;
      return total;
    })();
    const stepN = Object.keys(state.answers).length + 1;

    let optionsHtml = '';
    q.options.forEach(function (opt) {
      const subHtml = opt.sub ? '<small>' + escapeHtml(opt.sub) + '</small>' : '';
      optionsHtml += '<button type="button" class="wizard-option" data-value="' + escapeHtml(opt.value) + '">' +
        '<span class="wizard-option-marker" data-key="' + escapeHtml(opt.key) + '"></span>' +
        '<span class="wizard-option-text">' + escapeHtml(opt.label) + subHtml + '</span>' +
      '</button>';
    });

    const hintHtml = q.hint ? '<p class="wizard-hint">' + escapeHtml(q.hint) + '</p>' : '';

    card.innerHTML = '' +
      '<div class="wizard-progress">' +
        '<span class="wizard-progress-text">Step ' + stepN + ' of ' + totalQ + '</span>' +
        '<div class="wizard-progress-bar"><div class="wizard-progress-bar-fill" style="width:' + progressPct + '%"></div></div>' +
      '</div>' +
      '<div class="wizard-question">' + escapeHtml(q.text) + '</div>' +
      '<div class="wizard-options">' + optionsHtml + '</div>' +
      hintHtml +
      '<div class="wizard-actions">' +
        '<button type="button" class="pb-btn" id="wizardBack"' + (state.history.length === 0 ? ' disabled style="opacity:.4;cursor:not-allowed"' : '') + '>&larr; Back</button>' +
        '<div class="spacer"></div>' +
        '<button type="button" class="pb-btn" id="wizardRestart">Start over</button>' +
      '</div>';

    // Wire option clicks
    card.querySelectorAll('.wizard-option').forEach(function (btn) {
      btn.addEventListener('click', function () {
        answerQuestion(qId, btn.getAttribute('data-value'));
      });
    });
    const backBtn = card.querySelector('#wizardBack');
    if (backBtn) backBtn.addEventListener('click', goBack);
    const restartBtn = card.querySelector('#wizardRestart');
    if (restartBtn) restartBtn.addEventListener('click', restart);

    // Focus the first option for keyboard users
    setTimeout(function () {
      const first = card.querySelector('.wizard-option');
      if (first) first.focus();
    }, 50);
  }

  function answerQuestion(qId, value) {
    state.history.push(JSON.parse(JSON.stringify(state.answers)));
    state.answers[qId] = value;

    const next = nextQuestion(state.answers);
    if (next) {
      renderQuestion(next);
    } else {
      finish();
    }
  }

  function goBack() {
    if (state.history.length === 0) return;
    state.answers = state.history.pop();
    const next = nextQuestion(state.answers);
    if (next) renderQuestion(next);
    else renderQuestion(state.currentQuestion);
  }

  function restart() {
    state.answers = {};
    state.history = [];
    renderQuestion('duration');
  }

  function finish() {
    const result = route(state.answers);
    if (result.visa) {
      // Build the destination URL with the answers as query params (for analytics + sharing)
      const params = new URLSearchParams();
      Object.keys(state.answers).forEach(function (k) { params.set(k, state.answers[k]); });
      params.set('from', 'wizard');
      window.location.href = '/' + result.visa + '/?' + params.toString();
    } else {
      // No clean match · show a "talk to an attorney" message inline
      renderNoMatch(result.message || 'Talk to an immigration attorney about your specific situation.');
    }
  }

  function renderNoMatch(msg) {
    const card = cardEl();
    if (!card) return;
    card.innerHTML = '' +
      '<div class="wizard-question">No clean visa match.</div>' +
      '<p>' + escapeHtml(msg) + '</p>' +
      '<div class="attorney-block" style="margin:1.5rem 0">' +
        '<h3>Talk to a person</h3>' +
        '<p>Some situations need a human to walk through the options. Chat with Catalina, our concierge, or message us on WhatsApp. We will hand you off to a licensed Colombian immigration attorney if you need one.</p>' +
        '<a href="https://wa.me/573103250953" class="pb-btn pb-gold" target="_blank" rel="noopener">WhatsApp +57 310 325 0953</a>' +
      '</div>' +
      '<div class="wizard-actions">' +
        '<button type="button" class="pb-btn" id="wizardBack">&larr; Back</button>' +
        '<div class="spacer"></div>' +
        '<button type="button" class="pb-btn" id="wizardRestart">Start over</button>' +
      '</div>';
    const backBtn = card.querySelector('#wizardBack');
    if (backBtn) backBtn.addEventListener('click', goBack);
    const restartBtn = card.querySelector('#wizardRestart');
    if (restartBtn) restartBtn.addEventListener('click', restart);
  }

  // ============================================================
  // UTIL
  // ============================================================

  function escapeHtml(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]);
    });
  }

  // ============================================================
  // BOOT
  // ============================================================

  function init() {
    if (!cardEl()) return;
    renderQuestion('duration');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

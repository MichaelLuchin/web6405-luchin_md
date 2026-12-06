const menResultsBody = document.getElementById('rampage-results');
const womenResultsBody = document.getElementById('rampage-women-results');
const resultsStatus = document.getElementById('rampage-status');
const refreshInterval = 5 * 60 * 1000;

function createResultRows(results) {
    const rows = document.createDocumentFragment();

    for (const { year, winner, country, points } of results) {
        const row = document.createElement('tr');
        row.className = 'results__row';

        const yearCell = row.insertCell();
        yearCell.className = 'results__cell results__cell--center';
        yearCell.textContent = year;

        const winnerCell = row.insertCell();
        winnerCell.className = 'results__cell';
        winnerCell.textContent = winner;

        if (country === null) {
            winnerCell.colSpan = 2;
        } else {
            const countryCell = row.insertCell();
            countryCell.className = 'results__cell';
            countryCell.textContent = country;
        }

        const pointsCell = row.insertCell();
        pointsCell.className = 'results__cell results__cell--right';
        pointsCell.textContent = points === null ? '—' : points.toFixed(2);
        rows.append(row);
    }

    return rows;
}

async function loadResults() {
    try {
        const response = await fetch('http://127.0.0.1:8000/rampage-results', {
            cache: 'no-store',
            signal: AbortSignal.timeout(10000),
        });

        if (!response.ok) {
            throw new Error('HTTP ' + response.status);
        }

        const { data: men, women } = await response.json();
        if (!Array.isArray(men) || !Array.isArray(women)) {
            throw new Error('Неверный формат результатов');
        }

        const menRows = createResultRows(men);
        const womenRows = createResultRows(women);
        menResultsBody.replaceChildren(menRows);
        womenResultsBody.replaceChildren(womenRows);
        resultsStatus.textContent = men.length || women.length ? '' : 'Результатов пока нет.';
    } catch {
        const hasResults = menResultsBody.rows.length || womenResultsBody.rows.length;
        resultsStatus.textContent = hasResults
            ? 'Не удалось обновить результаты. Повторим запрос через 5 минут.'
            : 'Не удалось загрузить результаты. Повторим запрос через 5 минут.';
    } finally {
        setTimeout(loadResults, refreshInterval);
    }
}

loadResults();

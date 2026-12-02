import { config } from './config.js';
//Hi kyle, :3c, pls don't steal my keys

let resultsContainer = document.getElementById('results');

async function fetchTable() {
    try {
        const response = await fetch(`${config.apiUrl}?select=*&checked_in=eq.true&consent_signed=eq.false`,{
            headers: {
            'apikey': config.apiKey,
            'Authorization': `Bearer ${config.apiKey}`
            }
        }
        );
        if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
        }

        const data = await response.json();

        if (!resultsContainer) {
        resultsContainer = document.createElement('div');
        resultsContainer.id = 'results';
        document.body.appendChild(resultsContainer);
        }

        //for each person magic boxes
        resultsContainer.innerHTML = '';
        if (data.length === 0) {
        resultsContainer.textContent = 'No problem here, YAY!!!'; //I want to add an emoji so bad but also noooooooo
        return;
        }

        data.forEach(person => {
            const eurydice = document.createElement('button');
            eurydice.className = 'fulloop';
            const nameHeading = document.createElement('p');
            nameHeading.textContent = `${person.first_name} ${person.last_name}`;

            const dobParagraph = document.createElement('p');
            dobParagraph.textContent = `Date of Birth: ${person.date_of_birth}`;
            eurydice.appendChild(nameHeading);
            eurydice.appendChild(dobParagraph);
            resultsContainer.appendChild(eurydice);
        });

    } catch (error) {
        resultsContainer.textContent = 'Sorry, I cannot connect to database'
        console.error('Fetch error:', error);
    }
}

fetchTable()
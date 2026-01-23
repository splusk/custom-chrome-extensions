const shareElements = [
  { id: 'share_1', type: 'value' },
  { id: 'share_2', type: 'value' },
];
const shareFields = shareElements.map((element) =>
  document.getElementById(element.id),
);
const errorField = document.getElementById('error');
const titleInput = document.getElementById('title');

const getTinyUrl = async (url) => {
  try {
    const urlToSave = await fetch(
      `http://tinyurl.com/api-create.php?url=${url}`,
    );
    return await urlToSave.text();
  } catch (error) {
    console.error('Error fetching tinyUrl:', error);
  }
  return url;
};

const getTab = async () => {
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (tab && tab.url) {
      return tab;
    } else {
      errorField.textContent = 'No active tab found.';
    }
  } catch (error) {
    console.error('Error fetching active tab:', error);
    errorField.textContent = 'Error fetching active tab.' + error;
  }
  return null;
};

const saveData = async (index, settings) => {
  const tab = await getTab();
  if (tab && tab.url) {
    const useDailyNote = settings[`useDailyNote_${index}`];
    const saveAsPrivate = settings[`saveAsPrivate_${index}`];
    const hasCustomCommand = settings[`customCommand_${index}`];
    const text = titleInput.value || tab.title;
    const url = saveAsPrivate ? await getTinyUrl(tab.url) : tab.url;
    const params = new URLSearchParams();
    params.set('vault', settings[`vaultName_${index}`]);
    if (useDailyNote) {
      params.set('daily', 'true');
      params.set('data', `- [${text.trim()}](${url})`);
      params.set('mode', 'append');
    } else {
      const filepath = `${settings[`vaultNameFile_${index}`]}`.trim();
      if (filepath !== '') {
        params.set('filepath', `${settings[`vaultNameFile_${index}`]}.md`);
      }
      if (hasCustomCommand) {
        const allParts = hasCustomCommand.split(';');
        allParts.forEach((part) => {
          const parts = part.split('=');
          if (parts.length === 2) {
            const key = parts[0].trim();
            const value = parts[1]
              .trim()
              .replaceAll('${text}', `'${text}'`)
              .replaceAll('${url}', `'${url}'`);
            params.set(key, value);
          }
        });
      } else {
        params.set('data', `[${text}](${url})`);
        params.set('mode', 'append');
      }
    }
    const uri = `obsidian://adv-uri?${params
      .toString()
      .replaceAll('+', '%20')}`;
    window.open(uri);
  }
};

const configureForm = async (settings) => {
  shareFields.forEach((field, counter) => {
    if (!settings[`enableVault_${counter + 1}`]) {
      const elements = document.querySelectorAll(
        `[id^="share_${counter + 1}"]`,
      );
      elements.forEach((el) => el.remove());
    } else {
      const index = counter + 1;
      field.textContent = `${field.textContent} to ${
        settings[`vaultName_${index}`]
      } Vault`;
      field.disabled = !settings[`enableVault_${index}`];
      field.addEventListener('click', async () => saveData(index, settings));
      chrome.commands.onCommand.addListener((command) => {
        if (index === 1 && command === 'trigger-button-action') {
          saveData(index, settings);
        }
      });
    }
  });
};

getSettings(configureForm);

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('title')?.focus();
});

titleInput?.addEventListener('keydown', async (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    const firstEnabledButton = shareFields.find(
      (field) => field && !field.disabled,
    );
    if (firstEnabledButton) {
      firstEnabledButton.click();
    }
  }
});

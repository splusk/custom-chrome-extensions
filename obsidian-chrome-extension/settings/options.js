const optionElements = [
  { id: 'enableVault_1', type: 'checked', defaultValue: true },
  { id: 'vaultName_1', type: 'value', defaultValue: '' },
  { id: 'vaultNameFile_1', type: 'value', defaultValue: 'Chrome.md' },
  { id: 'useDailyNote_1', type: 'checked', defaultValue: false },
  { id: 'saveAsPrivate_1', type: 'checked', defaultValue: false },
  { id: 'customCommand_1', type: 'value', defaultValue: '' },
  { id: 'enableVault_2', type: 'checked', defaultValue: false },
  { id: 'vaultName_2', type: 'value', defaultValue: '' },
  { id: 'vaultNameFile_2', type: 'value', defaultValue: 'Chrome.md' },
  { id: 'useDailyNote_2', type: 'checked', defaultValue: false },
  { id: 'saveAsPrivate_2', type: 'checked', defaultValue: false },
  { id: 'customCommand_2', type: 'value', defaultValue: '' },
];
const optionFields = optionElements
  .map((element) => document.getElementById(element.id))
  .filter(Boolean);
const saveButton = document.getElementById('saveSettingsButton');

const getIndex = (str) => {
  const match = str.match(/_(\d+)$/);
  return match ? parseInt(match[1], 10) : null;
};

getFieldById = (id) => {
  const field = optionFields.find((f) => f?.id === id);
  if (field) {
    return field;
  }
  const el = optionElements.find((element) => element.id === id);
  return el ? { id, [el.type]: el.defaultValue } : null;
};

const getSettings = (callback) => {
  chrome.storage.sync.get(
    optionElements.map((element) => element.id),
    (result) => {
      return callback(result);
    },
  );
};

const enableDisableElement = (element) => {
  const elementId = element.id;
  const elementValue =
    element[optionElements.find((el) => el.id === elementId).type];
  const index = getIndex(elementId);
  const isVaultEnabled = getFieldById(`enableVault_${index}`).checked;
  if (elementId === `enableVault_${index}`) {
    const parent = document.getElementById(index);
    if (parent) {
      Array.from(parent.querySelectorAll('input, button, select, textarea'))
        .filter((el) => el.id !== elementId)
        .forEach((child) => (child.disabled = !elementValue));
    }
  } else if (isVaultEnabled && elementId === `useDailyNote_${index}`) {
    const fileNameElement = getFieldById(`vaultNameFile_${index}`);
    const customCommandElement = getFieldById(`customCommand_${index}`);
    fileNameElement.disabled = elementValue;
    customCommandElement.disabled = elementValue;
  }
};

optionFields.forEach((field) => {
  field.addEventListener('change', (event) => {
    const element = getFieldById(field.id);
    element[element.type] = !event.target[element.type];
    enableDisableElement(element);
  });
});

if (saveButton) {
  saveButton.addEventListener('click', () => {
    const settings = Object.fromEntries(
      optionElements.map((key) => [key.id, getFieldById(key.id)[key.type]]),
    );
    chrome.storage.sync.set(settings, () => {
      alert('Settings saved!');
    });
  });
}

getSettings((result) => {
  optionElements.forEach(({ id, type, defaultValue }) => {
    const element = getFieldById(id);
    element[type] = result[id] ?? defaultValue;
    enableDisableElement(element);
  });
});

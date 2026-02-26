let lastAudioTime = Date.now();
const switchAdInterval = 15000; 

const adTabUrl = chrome.runtime.getURL("ad/adHGVJ.html");
const panelTabUrl = "https://valejaguaribe.local.conectew.com.br/conecte/painel/site/painelSenhas.jsf";

// --- NOVA FUNÇÃO: REINÍCIO MATINAL ---
// Reinicia a página se detectar que é um novo dia ou em um horário específico
function checkDailyRefresh() {
    const agora = new Date();
    // Se for entre 05:00 e 05:01 da manhã, recarrega a página
    if (agora.getHours() === 5 && agora.getMinutes() === 0) {
        chrome.tabs.query({}, (tabs) => {
            const panelTab = tabs.find(t => t.url.includes("painelSenhas.jsf"));
            if (panelTab) {
                chrome.tabs.reload(panelTab.id);
                console.log("Reinício matinal executado para limpar a sessão.");
            }
        });
    }
}

async function getTabs() {
  const allTabs = await chrome.tabs.query({});
  const adTab = allTabs.find(t => t.url.includes("adHGVJ.html"));
  const panelTab = allTabs.find(t => t.url.includes("painelSenhas.jsf"));
  return { adTab, panelTab };
}

async function monitorAudio() {
  const { adTab, panelTab } = await getTabs();

  // Se o painel sumiu (foi fechado por erro), a extensão tenta reabrir
  if (!panelTab) {
      console.log("Painel não encontrado. Tentando recuperar...");
      return; 
  }

  if (panelTab.audible) {
    lastAudioTime = Date.now();
    chrome.tabs.update(panelTab.id, { active: true });
  } else {
    if (Date.now() - lastAudioTime >= switchAdInterval) {
      if (adTab) {
        chrome.tabs.update(adTab.id, { active: true });
      }
    }
  }
}

// Executa a monitoração de áudio a cada 2 segundos
setInterval(monitorAudio, 2000);

// Executa a verificação de reinício a cada 1 minuto
setInterval(checkDailyRefresh, 60000);
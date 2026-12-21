// ---- state (mirrors the original React component's useState hooks) ----
const state = {
  sudo: false,
  relay: false,
  versionType: "latest",
  versionNumber: "2.9.4",
  tab: 0,
  domain: "",
  relayAddr: "relay.example.com",
  ip: "1.1.1.1",
  port: "443",
  panelPort: "2222",
  hysteriaPassword: Math.random().toString(36).slice(-10)
};

function escapeHtml(str){
  return String(str).replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
}

function sudoPrefix(){ return state.sudo ? "sudo " : ""; }

function installCmd(){
  return state.versionType === "latest"
    ? "bash <(curl -Ls https://raw.githubusercontent.com/MHSanaei/3x-ui/master/install.sh)"
    : `VERSION=v${state.versionNumber} && bash <(curl -Ls "https://raw.githubusercontent.com/MHSanaei/3x-ui/$VERSION/install.sh") $VERSION`;
}

function vlessJson(){
  return `{
  "listen": "127.0.0.1",
  "port": 2026,
  "protocol": "vless",
  "tag": "in-2026-tcp",
  "settings": {
    "clients": [],
    "decryption": "none",
    "encryption": "none",
    "testseed": [
      900,
      500,
      900,
      256
    ]
  },
  "sniffing": {
    "enabled": false
  },
  "streamSettings": {
    "network": "tcp",
    "tcpSettings": {
      "acceptProxyProtocol": true,
      "header": {
        "type": "none"
      }
    },
    "security": "none"
  }
}`;
}

function hysteriaJson(){
  return `{
  "listen": "",
  "port": 8443,
  "protocol": "hysteria",
  "tag": "in-8443-udp",
  "settings": {
    "clients": [],
    "version": 2
  },
  "sniffing": {
    "enabled": false
  },
  "streamSettings": {
    "network": "hysteria",
    "hysteriaSettings": {
      "version": 2,
      "udpIdleTimeout": 60,
      "masquerade": {
        "type": "",
        "dir": "",
        "url": "",
        "rewriteHost": false,
        "insecure": false,
        "content": "",
        "headers": {},
        "statusCode": 0
      }
    },
    "security": "tls",
    "tlsSettings": {
      "serverName": "${state.ip}",
      "minVersion": "1.2",
      "maxVersion": "1.3",
      "cipherSuites": "",
      "rejectUnknownSni": false,
      "disableSystemRoot": false,
      "enableSessionResumption": false,
      "certificates": [
        {
          "certificateFile": "/root/cert/ip/fullchain.pem",
          "keyFile": "/root/cert/ip/privkey.pem",
          "ocspStapling": 0,
          "oneTimeLoading": false,
          "usage": "encipherment",
          "buildChain": false,
          "useFile": true
        }
      ],
      "alpn": [
        "h3",
        "h2",
        "http/1.1"
      ],
      "echServerKeys": "",
      "settings": {
        "fingerprint": "firefox",
        "echConfigList": "",
        "pinnedPeerCertSha256": [],
        "verifyPeerCertByName": ""
      }
    },
    "finalmask": {
      "udp": [
        {
          "type": "salamander",
          "settings": {
            "password": "${state.hysteriaPassword}"
          }
        }
      ]
    }
  }
}`;
}

function inbound443Json(){
  return `{
  "listen": "",
  "port": ${state.port},
  "protocol": "vless",
  "tag": "in-${state.port}-tcp",
  "settings": {
    "clients": [],
    "decryption": "none",
    "encryption": "none",
    "testseed": [
      900,
      500,
      900,
      256
    ]
  },
  "sniffing": {
    "enabled": false
  },
  "streamSettings": {
    "network": "tcp",
    "tcpSettings": {
      "acceptProxyProtocol": false,
      "header": {
        "type": "none"
      }
    },
    "security": "tls",
    "tlsSettings": {
      "serverName": "${state.ip}",
      "minVersion": "1.2",
      "maxVersion": "1.3",
      "cipherSuites": "",
      "rejectUnknownSni": false,
      "disableSystemRoot": false,
      "enableSessionResumption": false,
      "certificates": [
        {
          "certificateFile": "/root/cert/ip/fullchain.pem",
          "keyFile": "/root/cert/ip/privkey.pem",
          "ocspStapling": 0,
          "oneTimeLoading": false,
          "usage": "encipherment",
          "buildChain": false,
          "useFile": true
        }
      ],
      "alpn": [
        "h2",
        "http/1.1"
      ],
      "echServerKeys": "",
      "settings": {
        "fingerprint": "firefox",
        "echConfigList": "",
        "pinnedPeerCertSha256": [],
        "verifyPeerCertByName": ""
      }
    }
  }
}`;
}

function renderParamGrid(el, rows){
  el.innerHTML = rows.map(([k,v]) => `<div class="param-item"><span class="k">${escapeHtml(k)}</span><span class="v">${escapeHtml(v)}</span></div>`).join("");
}

function render(){
  const sudo = sudoPrefix();
  const sni = state.domain || state.ip;
  const addrStrategy = state.relay ? state.relayAddr : "default";

  document.getElementById("code-apt").textContent = `${sudo}apt update && ${sudo}apt upgrade -y`;
  document.getElementById("code-install").textContent = `${sudo}${installCmd()}`;
  document.getElementById("code-ufw").textContent =
`${sudo}ufw allow ${state.panelPort}/tcp
${sudo}ufw allow ${state.port}/tcp
${sudo}ufw allow 8443/udp`;

  // step 2 tab content
  document.getElementById("param-title").textContent = `Обязательные параметры: ${state.tab===0?"VLESS TCP":"Hysteria2"}`;
  if(state.tab===0){
    renderParamGrid(document.getElementById("param-grid"), [
      ["Протокол","vless"],
      ["Адрес","127.0.0.1"],
      ["Стратегия адреса для ссылок", addrStrategy],
      ["Порт","2026"],
      ["Транспорт","TCP (RAW)"],
      ["Безопасность","none"]
    ]);
    document.getElementById("code-inbound2").textContent = vlessJson();
  } else {
    renderParamGrid(document.getElementById("param-grid"), [
      ["Протокол","hysteria2"],
      ["Стратегия адреса для ссылок", addrStrategy],
      ["Порт","8443"],
      ["Masquerade","404"],
      ["SNI", sni],
      ["uTLS","firefox"],
      ["Путь к сертификату (SSL)","Установить сертификат панели"]
    ]);
    document.getElementById("code-inbound2").textContent = hysteriaJson();
  }

  // step 3
  document.getElementById("main-inbound-title").textContent = `3. Создание основного инбаунда на ${state.port} порту`;
  renderParamGrid(document.getElementById("param-grid-443"), [
    ["Протокол","vless"],
    ["Стратегия адреса для ссылок", addrStrategy],
    ["Порт", state.port],
    ["Fallback","vless-2026"],
    ["Транспорт","TCP (RAW)"],
    ["Безопасность","TLS"],
    ["SNI", sni],
    ["uTLS","firefox"],
    ["Путь к сертификату (SSL)","Установить сертификат панели"]
  ]);
  document.getElementById("code-inbound443").textContent = inbound443Json();

  // inline code chips
  document.querySelector('[data-copy="sshCmd"]').textContent = `ssh root@${state.ip}`;

  // relay section (step 5)
  const relaySection = document.getElementById("relay-section");
  relaySection.style.display = state.relay ? "" : "none";
  if(state.relay){
    const relayTarget = state.relayAddr || "IP_ADDRESS";
    document.querySelector('[data-copy="relaySshCmd"]').textContent = `ssh root@${relayTarget}`;
    document.getElementById("relay-origin-ip").textContent = state.ip;
    document.getElementById("code-forward").textContent = `${sudo}ORIGIN_IP="${state.ip}" bash -c "$(curl -sSL https://raw.githubusercontent.com/denpiligrim/3dp-manager/main/forwarding_install.sh)"`;
    document.getElementById("code-nano").textContent = `${sudo}nano /etc/ufw/before.rules`;
    document.getElementById("code-dnat").textContent =
`-A PREROUTING -p tcp -m multiport --dports ${state.port},8443 -j DNAT --to-destination $ORIGIN_IP
-A PREROUTING -p udp -m multiport --dports ${state.port},8443 -j DNAT --to-destination $ORIGIN_IP`;
  }

  // table of contents
  const tocItems = [
    ["#install-panel","1. Установка панели 3x-ui на сервер"],
    ["#create-inbound","2. Создание подключений vless/hysteria"],
    ["#main-inbound",`3. Создание основного инбаунда на ${state.port} порту`],
    ["#create-sub","4. Создание подписки и добавление маршрутизации клиента"]
  ];
  if(state.relay) tocItems.push(["#relay-server","5. Настройка промежуточного сервера"]);
  document.getElementById("toc-list").innerHTML = tocItems.map(([href,label]) =>
    `<li><a href="${href}">${escapeHtml(label)}</a></li>`
  ).join("");
}

function setTab(i){
  state.tab = i;
  document.getElementById("tab-0").classList.toggle("active", i===0);
  document.getElementById("tab-1").classList.toggle("active", i===1);
  render();
}

function toggleAccordion(id){
  document.getElementById(id).classList.toggle("open");
}

// wire up inputs
document.getElementById("f-ip").addEventListener("input", e => { state.ip = e.target.value.trim(); render(); });
document.getElementById("f-domain").addEventListener("input", e => { state.domain = e.target.value.trim().toLowerCase(); render(); });
document.getElementById("f-port").addEventListener("input", e => { state.port = e.target.value.trim().toLowerCase(); render(); });
document.getElementById("f-panelPort").addEventListener("input", e => { state.panelPort = e.target.value.trim().toLowerCase(); render(); });
document.getElementById("f-sudo").addEventListener("change", e => { state.sudo = e.target.checked; render(); });
document.getElementById("f-relayAddr").addEventListener("input", e => { state.relayAddr = e.target.value.trim(); render(); });
document.getElementById("f-versionNumber").addEventListener("input", e => { state.versionNumber = e.target.value.trim(); render(); });
document.getElementById("f-version").addEventListener("change", e => {
  state.versionType = e.target.value;
  document.getElementById("f-versionNumber-wrap").style.display = state.versionType === "custom" ? "" : "none";
  render();
});
document.getElementById("f-relay").addEventListener("change", e => {
  state.relay = e.target.checked;
  document.getElementById("f-relayAddr-wrap").style.display = state.relay ? "" : "none";
  render();
});

document.getElementById("supportBtn").addEventListener("click", () => {
  document.getElementById("supportModal").classList.add("open");
});
document.getElementById("supportModal").addEventListener("click", e => {
  if(e.target.id === "supportModal") e.target.classList.remove("open");
});

// copy-to-clipboard
function flashCopied(btn){
  btn.classList.add("copied");
  setTimeout(() => btn.classList.remove("copied"), 1200);
}
document.querySelectorAll(".copy-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const target = document.getElementById(btn.dataset.target);
    navigator.clipboard.writeText(target.textContent).then(() => flashCopied(btn));
  });
});
document.querySelectorAll("code.inline.copy").forEach(el => {
  el.addEventListener("click", () => {
    navigator.clipboard.writeText(el.textContent);
  });
});

render();

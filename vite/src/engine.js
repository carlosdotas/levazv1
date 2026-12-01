
    window.RotaApp = (() => {
      const canvas = document.getElementById('gameCanvas');
      const ctx = canvas.getContext('2d');

      // Constantes geográficas e de renderização
      const CITIES = {
        goiania: { id: 'goiania', name: 'Goiânia', coords: [-16.6869, -49.2648] },
        anapolis: { id: 'anapolis', name: 'Anápolis', coords: [-16.3281, -48.9534] },
        silvania: { id: 'silvania', name: 'Silvânia', coords: [-16.6594, -48.6083] },
        vianopolis: { id: 'vianopolis', name: 'Vianópolis', coords: [-16.7436, -48.5169] },
        bonfinopolis: { id: 'bonfinopolis', name: 'Bonfinópolis', coords: [-16.6186, -48.9631] },
        leopoldo: { id: 'leopoldo', name: 'Leopoldo de Bulhões', coords: [-16.6158, -48.7453] }
      };
      const GOIANIA_CENTER = CITIES.goiania.coords;
      const TILE_SIZE = 256;
      const MAP_ZOOM = 16;
      const MIN_ZOOM = 1 / 32768;
      const MAX_ZOOM = 64;

      const VEHICLES = {
        moto: { id: 'moto', name: 'Moto Expressa', desc: 'Rápida nas avenidas de Goiânia', price: 12.9, kind: 'moto' },
        carro: { id: 'carro', name: 'Carro Utilitário', desc: 'Ideal para caixas e compras', price: 21.5, kind: 'carro' },
        van: { id: 'van', name: 'Van Carga', desc: 'Maior espaço e múltiplas paradas', price: 36.0, kind: 'van' }
      };

      const MISSION_INFO = {
        Coleta: 'Buscamos o item no ponto indicado e levamos até você ou ao local escolhido.',
        Entrega: 'Retiramos o item e fazemos a entrega direta no endereço de destino.',
        Troca: 'Executamos a troca de itens entre pontos definidos com rota acompanhada.'
      };

      const MISSION_META = {
        Coleta: { icon: 'pickup', badge: 'Retirada' },
        Entrega: { icon: 'route', badge: 'Destino' },
        Troca: { icon: 'swap', badge: '2+ pontos' }
      };

      // ---------------- ÍCONES E COMPONENTES VISUAIS ----------------
      function svgIcon(kind, cls = 'w-4 h-4') {
        const icons = {
          box: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>`,
          pickup: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>`,
          swap: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 7h11l-3-3"/><path d="M17 17H6l3 3"/><path d="M18 7l-3 3"/><path d="M6 17l3-3"/></svg>`,
          map: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><path d="M9 3v15M15 6v15"/></svg>`,
          store: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/></svg>`,
          pix: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l4.5 4.5L12 12 7.5 7.5 12 3z"/><path d="M12 12l4.5 4.5L12 21l-4.5-4.5L12 12z"/><path d="M3 12l4.5-4.5L12 12l-4.5 4.5L3 12z"/><path d="M12 12l4.5-4.5L21 12l-4.5 4.5L12 12z"/></svg>`,
          moto: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h4l3-6h3"/><path d="M14 7h3l2 4"/></svg>`,
          carro: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 16l1.5-5h11L19 16"/><rect x="3" y="13" width="18" height="5" rx="2"/><circle cx="7" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/></svg>`,
          van: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7h12v10H3z"/><path d="M15 10h4l2 3v4h-6z"/><circle cx="7" cy="17" r="1.5"/><circle cx="18" cy="17" r="1.5"/></svg>`,
          bakery: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 13c0-3.5 3.6-6 8-6s8 2.5 8 6v5H4v-5z"/><path d="M8 7V5M12 7V4M16 7V5"/></svg>`,
          cart: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/><path d="M3 5h2l2.4 10h10.2l2-7H7"/></svg>`,
          health: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/></svg>`,
          burger: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10c0-3.5 3.6-6 8-6s8 2.5 8 6H4z"/><path d="M3 13h18"/><path d="M4 16h16v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2z"/></svg>`,
          search: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>`,
          copy: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>`,
          check: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6L9 17l-5-5"/></svg>`,
          skip: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`,
          route: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H13a3 3 0 0 0 3-3V8.5"/></svg>`,
          list: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>`,
          user: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>`
        };
        return icons[kind] || icons.box;
      }

      // Estado central da aplicação
      const state = {
        level: 4,
        xp: 65,
        coins: 240,
        anchorLatLng: [...GOIANIA_CENTER],
        userLatLng: [...GOIANIA_CENTER],
        userAvatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80',
        hasRealLocation: false,
        currentCityId: 'goiania',
        camX: 0,
        camY: 0,
        targetCamX: 0,
        targetCamY: 0,
        zoom: 1,
        targetZoom: 1,
        activeTileZoom: MAP_ZOOM,
        zoomSettleTimer: null,
        isPanning: false,
        panMoved: false,
        lastX: 0,
        lastY: 0,
        pinchStartDist: null,
        pinchStartZoom: 1,
        pulse: 0,
        tiles: {},
        markerImages: {},
        mapBufferCanvas: null,
        mapBufferCtx: null,
        hasMapBuffer: false,
        stores: [],
        activeMapChipId: null,
        mapChipExpand: 0,
        cart: {},
        likedStores: {},
        favoriteStores: {},
        orders: [
          {
            id: 'PED-104',
            title: 'Entrega Setor Oeste → Centro',
            vehicle: 'Moto Expressa',
            status: 'Concluído',
            reward: '+25 XP • +35 moedas',
            time: 'Hoje, 14:20'
          }
        ],
        particles: [],
        routePoints: null,
        questTimer: null,
        toastTimer: null,
        flow: {
          step: 1,
          type: 'Coleta',
          item: '',
          originText: 'Minha localização atual',
          originLatLng: [...GOIANIA_CENTER],
          destText: '',
          destLatLng: null,
          thirdText: '',
          thirdLatLng: null,
          vehicle: 'moto',
          pixModal: false,
          pixCode: '00020126580014BR.GOV.BCB.PIX0136rota-rpg-goiania-pix-20265204000053039865802BR5916ROTA RPG GOIANIA6007GOIANIA62070503***6304A9F1'
        }
      };

      // ---------------- PROJEÇÃO GEOGRÁFICA E TILES ----------------
      function latLngToWorld(latLng) {
        const [lat, lng] = latLng;
        const n = Math.pow(2, MAP_ZOOM);
        const x0 = ((state.anchorLatLng[1] + 180) / 360) * n * TILE_SIZE;
        const lat0Rad = (state.anchorLatLng[0] * Math.PI) / 180;
        const y0 =
          ((1 - Math.log(Math.tan(lat0Rad) + 1 / Math.cos(lat0Rad)) / Math.PI) / 2) *
          n *
          TILE_SIZE;

        const x = ((lng + 180) / 360) * n * TILE_SIZE;
        const latRad = (lat * Math.PI) / 180;
        const y =
          ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) *
          n *
          TILE_SIZE;

        return { x: x - x0, y: y - y0 };
      }

      function worldToLatLng(wx, wy) {
        const n = Math.pow(2, MAP_ZOOM);
        const x0 = ((state.anchorLatLng[1] + 180) / 360) * n * TILE_SIZE;
        const lat0Rad = (state.anchorLatLng[0] * Math.PI) / 180;
        const y0 =
          ((1 - Math.log(Math.tan(lat0Rad) + 1 / Math.cos(lat0Rad)) / Math.PI) / 2) *
          n *
          TILE_SIZE;

        const x = x0 + wx;
        const y = y0 + wy;
        const lng = (x / (n * TILE_SIZE)) * 360 - 180;
        const mercN = Math.PI - (2 * Math.PI * y) / (n * TILE_SIZE);
        const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(mercN) - Math.exp(-mercN)));
        return [lat, lng];
      }

      function getTile(tx, ty, tz = MAP_ZOOM) {
        const maxTile = Math.pow(2, tz);
        const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
        if (ty < 0 || ty >= maxTile) return null;

        const key = `${tz}_${wrappedX}_${ty}`;
        if (state.tiles[key]) return state.tiles[key];

        const sub = ['a', 'b', 'c'][Math.abs(wrappedX + ty) % 3];
        const sources = [
          `https://${sub}.tile.openstreetmap.org/${tz}/${wrappedX}/${ty}.png`,
          `https://${sub}.basemaps.cartocdn.com/dark_all/${tz}/${wrappedX}/${ty}.png`
        ];

        const img = new Image();
        img.crossOrigin = 'anonymous';
        const rec = { img, loaded: false, sourceIdx: 0 };
        img.onload = () => {
          rec.loaded = true;
        };
        img.onerror = () => {
          rec.sourceIdx += 1;
          if (rec.sourceIdx < sources.length) {
            img.src = sources[rec.sourceIdx];
          } else {
            rec.loaded = false;
          }
        };
        img.src = sources[0];
        state.tiles[key] = rec;
        return rec;
      }

      function detectNearestCity() {
        const centerLatLng = worldToLatLng(state.camX, state.camY);
        let nearest = CITIES.goiania;
        let minDist = Infinity;

        Object.values(CITIES).forEach((city) => {
          const dLat = centerLatLng[0] - city.coords[0];
          const dLng = centerLatLng[1] - city.coords[1];
          const dist = Math.hypot(dLat, dLng);
          if (dist < minDist) {
            minDist = dist;
            nearest = city;
          }
        });

        if (nearest.id !== state.currentCityId) {
          state.currentCityId = nearest.id;
          const labelEl = document.getElementById('hudCityLabel');
          if (labelEl) labelEl.textContent = nearest.name;
        }
      }

      // ---------------- HUD, NOTIFICAÇÕES E RECOMPENSAS ----------------
      function updateHud() {
        document.getElementById('hudLevel').textContent = state.level;
        document.getElementById('hudCoins').textContent = state.coins;
        document.getElementById('hudXp').textContent = state.xp;
        document.getElementById('hudXpBar').style.width = `${state.xp}%`;
        const cityLabel = document.getElementById('hudCityLabel');
        if (cityLabel && CITIES[state.currentCityId]) {
          cityLabel.textContent = CITIES[state.currentCityId].name;
        }
      }

      function toast(msg) {
        const el = document.getElementById('gameToast');
        if (!el) return;
        el.textContent = msg;
        el.classList.remove('hidden');
        clearTimeout(state.toastTimer);
        state.toastTimer = setTimeout(() => {
          el.classList.add('hidden');
        }, 2400);
      }

      function addParticles(wx, wy, color = '#38bdf8', count = 14) {
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
          const spd = 1.2 + Math.random() * 2.4;
          state.particles.push({
            x: wx,
            y: wy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            size: 2.5 + Math.random() * 2.5,
            color,
            life: 1
          });
        }
      }

      function rewardPlayer(xpGain, coinGain) {
        state.coins += coinGain;
        state.xp += xpGain;
        while (state.xp >= 100) {
          state.xp -= 100;
          state.level += 1;
          toast(`Subiu para o nível ${state.level}!`);
        }
        updateHud();
      }

      // ---------------- DADOS DEMONSTRATIVOS E IMAGENS DAS LOJAS ----------------
      function createNearbyStores(center) {
        const [lat, lng] = center;
        const base = [
          {
            id: 'sol-oeste',
            name: 'Padaria Sol do Oeste',
            tag: 'Lanches & Café',
            district: 'Setor Oeste',
            npc: 'Mestre Bento',
            line: 'Pão de queijo quentinho na hora em Goiânia!',
            icon: 'bakery',
            photo: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80',
            accent: '#f59e0b',
            dLat: 0.0014,
            dLng: -0.0018,
            items: [
              {
                id: 'pq',
                name: 'Porção Pão de Queijo',
                info: '12 unidades',
                desc: 'Assados na hora com queijo curado de Goiás, casquinha dourada e miolo macio para acompanhar sua rota.',
                price: 18.0,
                photos: [
                  'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80'
                ]
              },
              {
                id: 'cf',
                name: 'Café Gelado',
                info: '400ml',
                desc: 'Espresso filtrado gelado com toque de baunilha e gelo cristalino, ideal para dias quentes em Goiânia.',
                price: 12.5,
                photos: [
                  'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80'
                ]
              }
            ]
          },
          {
            id: 'cerrado-emp',
            name: 'Empório do Cerrado',
            tag: 'Mercado & Bebidas',
            district: 'Setor Marista',
            npc: 'Mercadora Lara',
            line: 'Itens frescos prontos para sua rota.',
            icon: 'cart',
            photo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80',
            accent: '#10b981',
            dLat: -0.0015,
            dLng: 0.0019,
            items: [
              {
                id: 'fr',
                name: 'Cesta do Cerrado',
                info: 'Seleção do dia',
                desc: 'Seleção variada de frutas e itens frescos da região, embalados com cuidado para chegar intactos.',
                price: 29.9,
                photos: [
                  'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1519996529931-28324d5a630e?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'
                ]
              },
              {
                id: 'ag',
                name: 'Água com Gás',
                info: '1,5L gelada',
                desc: 'Garrafa de 1,5L bem gelada com gás refrescante para manter a hidratação durante o trajeto.',
                price: 6.5,
                photos: [
                  'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1560023907-5f339617ea30?auto=format&fit=crop&w=800&q=80'
                ]
              }
            ]
          },
          {
            id: 'botica-24h',
            name: 'Botica Rápida 24h',
            tag: 'Saúde & Cuidados',
            district: 'Setor Bueno',
            npc: 'Boticário Theo',
            line: 'Entrega ágil quando você precisa.',
            icon: 'health',
            photo: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=300&q=80',
            accent: '#38bdf8',
            dLat: 0.0018,
            dLng: 0.0013,
            items: [
              {
                id: 'kt',
                name: 'Kit Primeiros Socorros',
                info: 'Portátil',
                desc: 'Estojo compacto com curativos, gaze, antisséptico e itens essenciais para casa, carro ou mochila.',
                price: 24.0,
                photos: [
                  'https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=800&q=80'
                ]
              },
              {
                id: 'vt',
                name: 'Vitamina C',
                info: '10 comprimidos',
                desc: 'Suplemento prático em cartela com 10 comprimidos para reforçar a rotina diária de cuidados.',
                price: 16.9,
                photos: [
                  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=800&q=80'
                ]
              }
            ]
          },
          {
            id: 'burger-go',
            name: 'Hamburgueria Goiás',
            tag: 'Burgers Artesanais',
            district: 'Jardim Goiás',
            npc: 'Chef Kael',
            line: 'Blend artesanal e batata crocante.',
            icon: 'burger',
            photo: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80',
            accent: '#f43f5e',
            dLat: -0.0019,
            dLng: -0.0012,
            items: [
              {
                id: 'bg',
                name: 'Goiás Duplo Bacon',
                info: 'Brioche e cheddar',
                desc: 'Dois hambúrgueres suculentos no pão brioche selado, cheddar cremoso e fatias crocantes de bacon.',
                price: 34.0,
                photos: [
                  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80'
                ]
              },
              {
                id: 'bt',
                name: 'Batata Rústica',
                info: 'Porção média',
                desc: 'Batatas cortadas em canoa com casca, temperadas com ervas e fritas até ficarem douradas e crocantes.',
                price: 15.0,
                photos: [
                  'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?auto=format&fit=crop&w=800&q=80'
                ]
              }
            ]
          }
        ];

        return base.map((s) => {
          const coords = [lat + s.dLat, lng + s.dLng];
          const world = latLngToWorld(coords);
          loadMarkerPhoto(s.id, s.photo, s.name);
          return { ...s, latLng: coords, worldX: world.x, worldY: world.y, radius: 28 };
        });
      }

      function loadMarkerPhoto(key, url, fallbackLabel) {
        if (state.markerImages[key]) return state.markerImages[key];
        const fallbackUrl = `https://placehold.co/160x160/1e293b/f8fafc?text=${encodeURIComponent(
          (fallbackLabel || 'Foto').slice(0, 8)
        )}`;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        const rec = { img, loaded: false };
        img.onload = () => {
          rec.loaded = true;
        };
        img.onerror = () => {
          if (img.src !== fallbackUrl) {
            img.src = fallbackUrl;
          }
        };
        img.src = url || fallbackUrl;
        state.markerImages[key] = rec;
        return rec;
      }

      function refreshStoresPositions() {
        state.stores.forEach((s) => {
          const pt = latLngToWorld(s.latLng);
          s.worldX = pt.x;
          s.worldY = pt.y;
        });
      }

      // ---------------- CÂMERA E CONTROLES ----------------
      function pickTileZoom(safeZoom) {
        return Math.max(0, Math.min(19, Math.round(MAP_ZOOM + Math.log2(Math.max(MIN_ZOOM, safeZoom)))));
      }

      function warmupTilesAroundAnchor(tz) {
        const n = Math.pow(2, tz);
        const cLat = (state.anchorLatLng[0] * Math.PI) / 180;
        const cTx = Math.floor(((state.anchorLatLng[1] + 180) / 360) * n);
        const cTy = Math.floor(((1 - Math.log(Math.tan(cLat) + 1 / Math.cos(cLat)) / Math.PI) / 2) * n);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            getTile(cTx + dx, cTy + dy, tz);
          }
        }
      }

      function scheduleTileZoomUpdate() {
        state.activeTileZoom = pickTileZoom(state.zoom);
      }

      function zoom(delta) {
        state.targetZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, state.targetZoom * Math.pow(2, delta * 2.5)));
        scheduleTileZoomUpdate();
      }

      function setAnchor(coords, msg) {
        state.anchorLatLng = [...coords];
        state.targetCamX = 0;
        state.targetCamY = 0;
        state.targetZoom = 1;
        refreshStoresPositions();
        if (msg) toast(msg);
      }

      function focusUser() {
        const pt = latLngToWorld(state.userLatLng);
        state.targetCamX = pt.x;
        state.targetCamY = pt.y;
        state.targetZoom = 1;
        toast('Focado na sua localização');
      }

      function goHome() {
        closeModal();
        setAnchor(state.userLatLng, 'Início • Localização atual');
        state.targetZoom = 1;
      }

      // ---------------- TELAS DE PEDIDOS E PERFIL ----------------
      function openOrdersList() {
        openModal({
          iconKind: 'list',
          title: 'Meus Pedidos',
          body: state.orders.length
            ? state.orders
                .map(
                  (ord) => `
                    <div class="bg-slate-800/85 border border-slate-700/80 rounded-2xl p-3 space-y-1">
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-bold text-sky-300">${ord.id} • ${ord.time}</span>
                        <span class="text-xs font-bold ${
                          ord.status === 'Em andamento' ? 'text-amber-300' : 'text-emerald-400'
                        }">${ord.status}</span>
                      </div>
                      <p class="text-[13px] font-bold text-white">${ord.title}</p>
                      <p class="text-xs text-slate-300">${ord.vehicle} • ${ord.reward}</p>
                    </div>
                  `
                )
                .join('')
            : `<p class="text-[13px] text-slate-300">Nenhum pedido registrado ainda.</p>`,
          footer: `
            <button type="button" onclick="RotaApp.openDeliveryFlow()" class="rpg-btn rpg-btn-cyan w-full py-2.5 text-[13px]">
              + Novo Pedido de Coleta / Entrega
            </button>
          `
        });
      }

      function openProfile() {
        openModal({
          iconKind: 'user',
          title: 'Meu Perfil',
          body: `
            <div class="space-y-3">
              <div class="bg-slate-800/85 border border-slate-700/80 rounded-2xl p-3.5 flex items-center gap-3">
                <img src="${state.userAvatarUrl}" alt="Avatar do jogador" onerror="this.onerror=null;this.src='https://placehold.co/160x160/064e3b/6ee7b7?text=Japa';" class="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-400 shrink-0" />
                <div class="min-w-0">
                  <p class="text-[14px] font-bold text-white truncate">Japa • Explorador de Rotas</p>
                  <p class="text-xs text-slate-300 mt-0.5">Nível ${state.level} • ${state.coins} moedas • ${state.xp}% XP</p>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div class="bg-slate-800/75 border border-slate-700/70 rounded-2xl p-3">
                  <p class="text-xs text-slate-400">Pedidos feitos</p>
                  <p class="text-base font-bold text-white mt-0.5">${state.orders.length}</p>
                </div>
                <div class="bg-slate-800/75 border border-slate-700/70 rounded-2xl p-3">
                  <p class="text-xs text-slate-400">Região atual</p>
                  <p class="text-sm font-bold text-sky-300 mt-0.5 truncate">${CITIES[state.currentCityId]?.name || 'Goiânia'}</p>
                </div>
              </div>
            </div>
          `,
          footer: `
            <button type="button" onclick="RotaApp.openOrdersList()" class="rpg-btn rpg-btn-dark w-full py-2.5 text-[13px]">
              Ver Histórico de Pedidos
            </button>
          `
        });
      }

      // ---------------- VITRINES, PRODUTOS E INTERAÇÕES ----------------
      function openItemDetail(storeId, itemId, photoIdx = 0) {
        const store = state.stores.find((s) => s.id === storeId);
        if (!store) return;
        const item = store.items.find((i) => i.id === itemId);
        if (!item) return;

        if (!state.cart[store.id]) state.cart[store.id] = {};
        const qty = state.cart[store.id][item.id] || 0;
        const photos = item.photos && item.photos.length
          ? item.photos
          : ['https://placehold.co/600x400/1e293b/38bdf8?text=Item'];
        const safeIdx = Math.max(0, Math.min(photos.length - 1, photoIdx));
        const activePhoto = photos[safeIdx];

        openModal({
          iconKind: store.icon,
          title: item.name,
          body: `
            <div class="space-y-3">
              <div class="rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-950">
                <img src="${activePhoto}" alt="${item.name}" onerror="this.onerror=null;this.src='https://placehold.co/600x400/1e293b/38bdf8?text=Item';" class="w-full h-44 object-cover" />
              </div>
              ${
                photos.length > 1
                  ? `<div class="grid grid-cols-3 gap-2">
                      ${photos
                        .map(
                          (p, idx) => `
                            <button type="button" onclick="RotaApp.openItemDetail('${store.id}','${item.id}',${idx})" class="rounded-xl overflow-hidden border ${
                              idx === safeIdx ? 'border-sky-400 ring-2 ring-sky-400/30' : 'border-slate-700 opacity-75 hover:opacity-100'
                            } bg-slate-950 h-14">
                              <img src="${p}" alt="Foto ${idx + 1} de ${item.name}" onerror="this.onerror=null;this.src='https://placehold.co/200x140/1e293b/94a3b8?text=Foto';" class="w-full h-full object-cover" />
                            </button>
                          `
                        )
                        .join('')}
                    </div>`
                  : ''
              }
              <div class="bg-slate-800/80 border border-slate-700/70 rounded-2xl p-3 space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-semibold text-sky-300">${store.name} • ${item.info}</span>
                  <span class="text-sm font-bold text-emerald-400">R$ ${item.price.toFixed(2)}</span>
                </div>
                <p class="text-[13px] text-slate-300 leading-relaxed">${item.desc}</p>
              </div>
            </div>
          `,
          footer: `
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <button type="button" onclick="RotaApp.changeCartDetail('${store.id}','${item.id}',${safeIdx},-1)" class="rpg-btn rpg-btn-dark w-9 h-9 text-base">-</button>
                <span class="w-6 text-center text-sm font-bold text-white">${qty}</span>
                <button type="button" onclick="RotaApp.changeCartDetail('${store.id}','${item.id}',${safeIdx},1)" class="rpg-btn rpg-btn-cyan w-9 h-9 text-base">+</button>
              </div>
              <button type="button" onclick="RotaApp.openSingleStore('${store.id}')" class="rpg-btn rpg-btn-emerald px-4 py-2.5 text-[13px]">
                Voltar para a Loja
              </button>
            </div>
          `
        });
      }

      function openSingleStore(storeId) {
        const store = state.stores.find((s) => s.id === storeId);
        if (!store) return;
        if (!state.cart[store.id]) state.cart[store.id] = {};

        const profileOverlay = document.getElementById('storeProfileOverlay');
        const sameStore = !profileOverlay.classList.contains('hidden') && state.visibleStoreId === storeId;
        if (!sameStore) closeModal();
        state.visibleStoreId = storeId;

        const totalItems = Object.values(state.cart[store.id]).reduce((a, b) => a + b, 0);
        const totalPrice = store.items.reduce(
          (sum, it) => sum + (state.cart[store.id][it.id] || 0) * it.price,
          0
        );

        const liked = Boolean(state.likedStores[store.id]);
        const favorited = Boolean(state.favoriteStores[store.id]);

        const topAvatarEl = document.getElementById('storeProfileTopAvatar');
        if (topAvatarEl) {
          if (topAvatarEl.getAttribute('src') !== store.photo) topAvatarEl.src = store.photo;
          topAvatarEl.alt = store.name;
          topAvatarEl.style.borderColor = store.accent;
        }

        document.getElementById('storeProfileTopName').textContent = store.name;
        document.getElementById('storeProfileTopHandle').textContent = `${store.tag} • Loja Verificada`;
        document.getElementById('storeProfileTitle').textContent = store.name;
        document.getElementById('storeProfileMeta').textContent = `${store.tag} • Atendimento com ${store.npc}`;
        document.getElementById('storeProfileBio').textContent = store.line;
        document.getElementById('storeProfileDistrictPill').textContent = store.district || 'Goiânia';
        document.getElementById('storeProfileStatusPill').textContent = 'Aberto agora';
        document.getElementById('storeProfileProductsCount').textContent = `${store.items.length} itens`;
        document.getElementById('storeProfileSelectedCount').textContent = `${totalItems} no pedido`;

        const likeTopBtn = document.getElementById('storeProfileLikeTopBtn');
        likeTopBtn.innerHTML = `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="${
          liked ? 'currentColor' : 'none'
        }" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.5-9.5-9.2C.7 8.1 3.2 4 7.2 4c2.1 0 3.8 1 4.8 2.5C13 5 14.7 4 16.8 4c4 0 6.5 4.1 4.7 7.8C19 16.5 12 21 12 21z"/></svg>`;
        likeTopBtn.title = liked ? 'Curtido' : 'Curtir';
        likeTopBtn.className = `rpg-btn ${
          liked
            ? 'bg-rose-500/20 text-rose-300 border border-rose-400/60'
            : 'rpg-btn-dark text-slate-200'
        } w-9 h-9 flex items-center justify-center`;
        likeTopBtn.onclick = () => {
          state.likedStores[store.id] = !state.likedStores[store.id];
          toast(state.likedStores[store.id] ? `Você curtiu ${store.name}` : `Curtida removida de ${store.name}`);
          openSingleStore(store.id);
        };

        const favTopBtn = document.getElementById('storeProfileFavTopBtn');
        favTopBtn.innerHTML = `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="${
          favorited ? 'currentColor' : 'none'
        }" stroke="currentColor" stroke-width="2"><polygon points="12 2.5 15.09 8.8 22 9.81 17 14.68 18.18 21.56 12 18.31 5.82 21.56 7 14.68 2 9.81 8.91 8.8 12 2.5"/></svg>`;
        favTopBtn.title = favorited ? 'Favorito' : 'Favoritar';
        favTopBtn.className = `rpg-btn ${
          favorited
            ? 'bg-amber-400/20 text-amber-300 border border-amber-300/60'
            : 'rpg-btn-dark text-slate-200'
        } w-9 h-9 flex items-center justify-center`;
        favTopBtn.onclick = () => {
          state.favoriteStores[store.id] = !state.favoriteStores[store.id];
          toast(state.favoriteStores[store.id] ? `${store.name} salvo nos favoritos` : `${store.name} removido dos favoritos`);
          openSingleStore(store.id);
        };

        const bannerEl = document.getElementById('storeProfileBanner');
        bannerEl.style.background = `linear-gradient(125deg, ${store.accent}36 0%, #0f172a 58%, #020617 100%)`;

        const avatarEl = document.getElementById('storeProfileAvatar');
        if (avatarEl.getAttribute('src') !== store.photo) avatarEl.src = store.photo;
        avatarEl.style.borderColor = store.accent;

        patchMarkup(document.getElementById('storeProfileProductsList'), store.items
          .map((it) => {
            const qty = state.cart[store.id][it.id] || 0;
            const thumb = (it.photos && it.photos[0]) || store.photo;
            return `
              <div class="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3">
                <button type="button" onclick="RotaApp.openItemDetail('${store.id}','${it.id}',0)" class="flex items-center gap-3 text-left min-w-0 flex-1 group">
                  <img src="${thumb}" alt="${it.name}" onerror="this.onerror=null;this.src='https://placehold.co/160x160/1e293b/38bdf8?text=Item';" class="w-14 h-14 rounded-xl object-cover border border-slate-700/80 shrink-0 group-hover:border-sky-400/60 transition" />
                  <div class="min-w-0">
                    <p class="text-[13px] font-bold text-white truncate group-hover:text-sky-300 transition">${it.name}</p>
                    <p class="text-[11px] text-slate-400 truncate">${it.info}</p>
                    <p class="text-xs font-extrabold text-emerald-400 mt-0.5">R$ ${it.price.toFixed(2)}</p>
                  </div>
                </button>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button type="button" onclick="RotaApp.changeCart('${store.id}','${it.id}',-1)" class="rpg-btn rpg-btn-dark w-8 h-8 text-sm">-</button>
                  <span class="w-5 text-center text-xs font-bold text-white">${qty}</span>
                  <button type="button" onclick="RotaApp.changeCart('${store.id}','${it.id}',1)" class="rpg-btn rpg-btn-cyan w-8 h-8 text-sm">+</button>
                </div>
              </div>
            `;
          })
          .join(''));

        document.getElementById('storeProfileCartSummary').textContent = `${totalItems} item(ns) selecionado(s)`;
        document.getElementById('storeProfileCartTotal').textContent = `R$ ${totalPrice.toFixed(2)}`;

        const orderBtn = document.getElementById('storeProfileOrderBtn');
        orderBtn.onclick = () => sendStoreOrder(store.id);

        const overlay = document.getElementById('storeProfileOverlay');
        overlay.classList.remove('hidden');
        overlay.classList.remove('store-profile-enter');
        if (!sameStore) document.getElementById('storeProfileScroll').scrollTop = 0;
      }

      function closeStoreProfile() {
        const overlay = document.getElementById('storeProfileOverlay');
        if (overlay) overlay.classList.add('hidden');
      }

      function openStoreQuickCard(storeId) {
        const store = state.stores.find((s) => s.id === storeId);
        if (!store) return;

        const liked = Boolean(state.likedStores[store.id]);
        const favorited = Boolean(state.favoriteStores[store.id]);

        openModal({
          iconKind: store.icon,
          title: store.name,
          body: `
            <div class="space-y-3">
              <div class="flex items-center gap-3 bg-slate-800/80 border border-slate-700/75 rounded-2xl p-3">
                <img src="${store.photo}" alt="${store.name}" onerror="this.onerror=null;this.src='https://placehold.co/160x160/1e293b/f8fafc?text=Loja';" class="w-14 h-14 rounded-2xl object-cover border-2 shrink-0" style="border-color:${store.accent}" />
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-xs font-bold text-sky-300">${store.tag}</span>
                    <span class="text-xs text-slate-400">•</span>
                    <span class="text-xs text-slate-300">${store.district || 'Goiânia'}</span>
                  </div>
                  <p class="text-xs text-slate-300 mt-1 leading-snug">${store.line}</p>
                  <p class="text-[11px] text-emerald-300 mt-1 font-semibold">Responsável: ${store.npc} • 4.9 ★</p>
                </div>
              </div>

              <div class="grid grid-cols-3 gap-2">
                <button type="button" onclick="RotaApp.openSingleStore('${store.id}')" class="rpg-btn rpg-btn-cyan py-2.5 px-2 text-xs flex flex-col items-center justify-center gap-1">
                  <span>Visitar</span>
                </button>
                <button type="button" onclick="RotaApp.toggleLikeStore('${store.id}')" class="rpg-btn ${
                  liked ? 'rpg-btn-emerald ring-1 ring-emerald-400/50' : 'rpg-btn-dark'
                } py-2.5 px-2 text-xs flex flex-col items-center justify-center gap-1">
                  <span>${liked ? 'Curtido' : 'Curtir'}</span>
                </button>
                <button type="button" onclick="RotaApp.toggleFavoriteStore('${store.id}')" class="rpg-btn ${
                  favorited ? 'rpg-btn-amber ring-1 ring-amber-300/60 text-amber-200' : 'rpg-btn-dark'
                } py-2.5 px-2 text-xs flex flex-col items-center justify-center gap-1">
                  <span>${favorited ? 'Favorito' : 'Favoritar'}</span>
                </button>
              </div>
            </div>
          `
        });
      }

      function toggleLikeStore(storeId) {
        const store = state.stores.find((s) => s.id === storeId);
        if (!store) return;
        state.likedStores[storeId] = !state.likedStores[storeId];
        toast(state.likedStores[storeId] ? `Você curtiu ${store.name}` : `Curtida removida de ${store.name}`);
        openStoreQuickCard(storeId);
      }

      function toggleFavoriteStore(storeId) {
        const store = state.stores.find((s) => s.id === storeId);
        if (!store) return;
        state.favoriteStores[storeId] = !state.favoriteStores[storeId];
        toast(
          state.favoriteStores[storeId]
            ? `${store.name} salvo nos favoritos`
            : `${store.name} removido dos favoritos`
        );
        openStoreQuickCard(storeId);
      }

      function openStoresList() {
        openModal({
          iconKind: 'store',
          title: 'Lojas no Mapa',
          body: state.stores
            .map(
              (s) => `
                <button type="button" onclick="RotaApp.openSingleStore('${s.id}')" class="w-full text-left bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 rounded-2xl p-3 flex items-center justify-between gap-3 transition">
                  <div class="flex items-center gap-3 min-w-0">
                    <img src="${s.photo}" alt="${s.name}" onerror="this.onerror=null;this.src='https://placehold.co/120x120/1e293b/f8fafc?text=Loja';" class="w-11 h-11 rounded-xl object-cover border border-slate-600 shrink-0" />
                    <div class="min-w-0">
                      <p class="text-[13px] font-bold text-white truncate">${s.name}</p>
                      <p class="text-xs text-slate-300 truncate">${s.tag} • ${s.npc}</p>
                    </div>
                  </div>
                  <span class="text-xs font-bold text-sky-300 shrink-0">Abrir →</span>
                </button>
              `
            )
            .join('')
        });
      }

      // ---------------- CIDADES E GEOLOCALIZAÇÃO ----------------
      function recenterGoiania() {
        const currentCity = CITIES[state.currentCityId] || CITIES.goiania;
        openModal({
          iconKind: 'map',
          title: 'Cidades de Goiás',
          body: `
            <div class="space-y-2">
              <p class="text-xs text-slate-300">O nome no topo muda conforme você move o mapa. Escolha uma cidade para centralizar:</p>
              ${Object.values(CITIES)
                .map((city) => {
                  const active = city.id === currentCity.id;
                  return `
                    <button type="button" onclick="RotaApp.focusCity('${city.id}')" class="w-full text-left rounded-2xl p-3 border flex items-center justify-between gap-2 transition ${
                      active
                        ? 'bg-sky-950/60 border-sky-400 text-white'
                        : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700/70 text-slate-200'
                    }">
                      <div>
                        <p class="text-[13px] font-bold">${city.name}</p>
                        <p class="text-xs text-slate-400">${city.coords[0].toFixed(4)}, ${city.coords[1].toFixed(4)}</p>
                      </div>
                      <span class="text-xs font-bold ${active ? 'text-sky-300' : 'text-slate-400'}">${
                        active ? 'Atual' : 'Ir →'
                      }</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          `
        });
      }

      function focusCity(cityId) {
        const city = CITIES[cityId];
        if (!city) return;
        closeModal();
        state.currentCityId = city.id;
        const labelEl = document.getElementById('hudCityLabel');
        if (labelEl) labelEl.textContent = city.name;
        setAnchor(city.coords, `Mapa centralizado em ${city.name}`);
        state.targetZoom = 1;
      }

      function locateUser() {
        if (!navigator.geolocation) {
          setAnchor(state.userLatLng, 'Localização atual');
          return;
        }
        toast('Buscando sua localização...');
        try {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              const coords = [pos.coords.latitude, pos.coords.longitude];
              state.userLatLng = coords;
              state.hasRealLocation = true;
                state.gpsAccuracy = pos.coords.accuracy;
              state.flow.originLatLng = [...coords];
              setAnchor(coords, 'Localização atualizada');
              state.targetZoom = 1.15;
            },
            () => {
              setAnchor(state.userLatLng, 'Usando localização atual');
            },
            { enableHighAccuracy: false, timeout: 2500, maximumAge: 60000 }
          );
        } catch (_) {
          setAnchor(state.userLatLng, 'Usando localização atual');
        }
      }

      // ---------------- FLUXO DE SOLICITAÇÃO DE TRANSPORTE ----------------
      function openDeliveryFlow() {
        const f = state.flow;
        f.pixModal = false;

        const stepTitles = {
          1: 'Coleta e Entrega • Passo 1 de 3',
          2: 'Coleta e Entrega • Passo 2 de 3',
          3: 'Coleta e Entrega • Passo 3 de 3'
        };

        let bodyHtml = '';
        let footerHtml = '';

        if (f.step === 1) {
          const meta = MISSION_META[f.type] || MISSION_META.Coleta;
          bodyHtml = `
            <div class="space-y-3">
              <div class="grid grid-cols-3 gap-2">
                ${['Coleta', 'Entrega', 'Troca']
                  .map((t) => {
                    const m = MISSION_META[t];
                    const active = f.type === t;
                    return `
                      <button type="button" onclick="RotaApp.setFlowType('${t}')" class="rpg-btn py-2.5 px-2 text-xs flex flex-col items-center justify-center gap-1.5 ${
                        active ? 'rpg-btn-cyan ring-1 ring-sky-400/50' : 'rpg-btn-dark'
                      }">
                        <span class="w-7 h-7 rounded-xl flex items-center justify-center ${
                          active ? 'bg-sky-400/15 text-sky-300' : 'bg-slate-900/80 text-slate-300'
                        }">${svgIcon(m.icon, 'w-4 h-4')}</span>
                        <span>${t}</span>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
              <div class="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-3 space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300">${svgIcon(meta.icon, 'w-3.5 h-3.5')} ${f.type}</span>
                  <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-900 text-slate-300 border border-slate-700">${meta.badge}</span>
                </div>
                <p class="text-xs text-slate-200 leading-relaxed">${MISSION_INFO[f.type]}</p>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1">O que será transportado?</label>
                <input id="flowItemInput" type="text" value="${f.item}" oninput="RotaApp._setFlowField('item', this.value)" placeholder="Ex.: Encomenda, chaves, sacola..." class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-[13px] text-white placeholder-slate-400 focus:outline-none focus:border-sky-400" />
              </div>
            </div>
          `;
          footerHtml = `
            <button type="button" onclick="RotaApp.goFlowStep(2)" class="rpg-btn rpg-btn-cyan w-full py-2.5 text-[13px]">
              Continuar para Endereços →
            </button>
          `;
        } else if (f.step === 2) {
          bodyHtml = `
            <div class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1">Ponto de partida / coleta</label>
                <div class="flex gap-2">
                  <input id="flowOriginInput" type="text" value="${f.originText}" oninput="RotaApp._setFlowField('originText', this.value)" placeholder="Rua, avenida ou bairro..." class="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-[13px] text-white placeholder-slate-400 focus:outline-none focus:border-sky-400" />
                  <button type="button" onclick="RotaApp.searchFlowField('origin')" aria-label="Buscar origem" class="rpg-btn rpg-btn-dark px-3 flex items-center justify-center">${svgIcon('search', 'w-4 h-4')}</button>
                </div>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-300 mb-1">Ponto de destino / entrega</label>
                <div class="flex gap-2">
                  <input id="flowDestInput" type="text" value="${f.destText}" oninput="RotaApp._setFlowField('destText', this.value)" placeholder="Ex.: Setor Bueno, Goiânia..." class="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-[13px] text-white placeholder-slate-400 focus:outline-none focus:border-sky-400" />
                  <button type="button" onclick="RotaApp.searchFlowField('dest')" aria-label="Buscar destino" class="rpg-btn rpg-btn-cyan px-3 flex items-center justify-center">${svgIcon('search', 'w-4 h-4')}</button>
                </div>
              </div>
              ${
                f.type === 'Troca'
                  ? `<div>
                      <label class="block text-xs font-semibold text-slate-300 mb-1">Terceiro ponto (opcional)</label>
                      <div class="flex gap-2">
                        <input id="flowThirdInput" type="text" value="${f.thirdText}" oninput="RotaApp._setFlowField('thirdText', this.value)" placeholder="Ponto extra da troca..." class="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-[13px] text-white placeholder-slate-400 focus:outline-none focus:border-sky-400" />
                        <button type="button" onclick="RotaApp.searchFlowField('third')" aria-label="Buscar terceiro ponto" class="rpg-btn rpg-btn-dark px-3 flex items-center justify-center">${svgIcon('search', 'w-4 h-4')}</button>
                      </div>
                    </div>`
                  : ''
              }
            </div>
          `;
          footerHtml = `
            <div class="flex gap-2">
              <button type="button" onclick="RotaApp.goFlowStep(1)" class="rpg-btn rpg-btn-dark px-4 py-2.5 text-[13px]">← Voltar</button>
              <button type="button" onclick="RotaApp.goFlowStep(3)" class="rpg-btn rpg-btn-cyan flex-1 py-2.5 text-[13px]">Escolher Veículo →</button>
            </div>
          `;
        } else {
          const chosen = VEHICLES[f.vehicle] || VEHICLES.moto;
          bodyHtml = `
            <div class="space-y-2.5">
              ${Object.values(VEHICLES)
                .map((v) => {
                  const sel = f.vehicle === v.id;
                  return `
                    <button type="button" onclick="RotaApp.setVehicle('${v.id}')" class="w-full text-left rounded-2xl p-3 border flex items-center justify-between gap-2.5 transition ${
                      sel
                        ? 'bg-sky-950/60 border-sky-400 text-white'
                        : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700/70 text-slate-200'
                    }">
                      <div class="flex items-center gap-3 min-w-0">
                        <span class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-sky-300 shrink-0">${svgIcon(v.kind, 'w-5 h-5')}</span>
                        <div class="min-w-0">
                          <p class="text-[13px] font-bold">${v.name}</p>
                          <p class="text-xs text-slate-400 truncate">${v.desc}</p>
                        </div>
                      </div>
                      <span class="text-xs font-bold text-emerald-400 shrink-0">R$ ${v.price.toFixed(2)}</span>
                    </button>
                  `;
                })
                .join('')}
              <div class="bg-slate-800/75 border border-slate-700/70 rounded-2xl p-3 flex items-center justify-between">
                <span class="text-xs font-semibold text-slate-300">Total estimado (${f.type})</span>
                <span class="text-sm font-bold text-emerald-400">R$ ${chosen.price.toFixed(2)}</span>
              </div>
            </div>
          `;
          footerHtml = `
            <div class="flex gap-2">
              <button type="button" onclick="RotaApp.goFlowStep(2)" class="rpg-btn rpg-btn-dark px-3.5 py-2.5 text-xs">← Voltar</button>
              <button type="button" onclick="RotaApp.openPixScreen()" class="rpg-btn rpg-btn-amber px-3.5 py-2.5 text-xs inline-flex items-center gap-1.5">${svgIcon('pix', 'w-4 h-4 text-sky-300')} Pix</button>
              <button type="button" onclick="RotaApp.finishFlow()" class="rpg-btn rpg-btn-emerald flex-1 py-2.5 text-xs">Chamar agora</button>
            </div>
          `;
        }

        openModal({
          iconKind: 'box',
          title: stepTitles[f.step] || 'Coleta e Entrega',
          body: bodyHtml,
          footer: footerHtml
        });
      }

      function _setFlowField(key, val) {
        state.flow[key] = val;
      }

      function setFlowType(type) {
        state.flow.type = type;
        openDeliveryFlow();
      }

      function goFlowStep(step) {
        state.flow.step = step;
        openDeliveryFlow();
      }

      async function searchFlowField(field) {
        const inputMap = {
          origin: 'flowOriginInput',
          dest: 'flowDestInput',
          third: 'flowThirdInput'
        };
        const el = document.getElementById(inputMap[field]);
        const query = (el ? el.value : state.flow[`${field}Text`]) || '';
        if (!query.trim()) {
          toast('Digite um endereço ou local');
          return;
        }
        toast('Localizando no mapa...');
        const found = await geocodeAddress(query);
        if (!found) {
          toast('Endereço não encontrado');
          return;
        }
        state.flow[`${field}Text`] = found.label;
        state.flow[`${field}LatLng`] = found.coords;
        if (el) el.value = found.label;
        setAnchor(found.coords, `Ponto definido: ${found.label}`);
        openDeliveryFlow();
      }

      function setVehicle(vId) {
        state.flow.vehicle = vId;
        openDeliveryFlow();
      }

      // ---------------- PAGAMENTO DEMONSTRATIVO ----------------
      function openPixScreen() {
        const chosen = VEHICLES[state.flow.vehicle] || VEHICLES.moto;
        openModal({
          iconKind: 'pix',
          title: 'Pagamento via Pix',
          body: `
            <div class="space-y-3">
              <div class="bg-slate-800/80 border border-slate-700/70 rounded-2xl p-3.5 text-center space-y-1">
                <p class="text-xs text-slate-400">Valor do pedido (${chosen.name})</p>
                <p class="text-xl font-bold text-emerald-400">R$ ${chosen.price.toFixed(2)}</p>
              </div>
              <div class="bg-slate-800/80 border border-slate-700/70 rounded-2xl p-3 space-y-2">
                <p class="text-xs font-semibold text-slate-300">Código Pix Copia e Cola</p>
                <p class="text-[11px] font-mono text-sky-200 break-all bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">${state.flow.pixCode}</p>
                <button type="button" onclick="RotaApp.copyPix()" class="rpg-btn rpg-btn-dark w-full py-2 text-xs inline-flex items-center justify-center gap-1.5">
                  ${svgIcon('copy', 'w-3.5 h-3.5')} Copiar código Pix
                </button>
              </div>
            </div>
          `,
          footer: `
            <div class="flex gap-2">
              <button type="button" onclick="RotaApp.openDeliveryFlow()" class="rpg-btn rpg-btn-dark px-4 py-2.5 text-xs">← Voltar</button>
              <button type="button" onclick="RotaApp.finishFlow()" class="rpg-btn rpg-btn-emerald flex-1 py-2.5 text-xs inline-flex items-center justify-center gap-1.5">
                ${svgIcon('check', 'w-4 h-4')} Confirmar e Chamar
              </button>
            </div>
          `
        });
      }

      function copyPix() {
        try {
          const ta = document.createElement('textarea');
          ta.value = state.flow.pixCode;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          toast('Código Pix copiado!');
        } catch (_) {
          toast('Não foi possível copiar');
        }
      }

      function closePixScreen() {
        openDeliveryFlow();
      }

      async function finishFlow() {
        const f = state.flow;
        let dest = f.destLatLng;
        if (!dest && f.destText.trim()) {
          const geocoded = await geocodeAddress(f.destText);
          if (geocoded) dest = geocoded.coords;
        }
        if (!dest) {
          const fallbackStore = state.stores[0];
          dest = fallbackStore ? fallbackStore.latLng : [state.anchorLatLng[0] + 0.002, state.anchorLatLng[1] + 0.002];
        }

        const itemLabel = f.item.trim() ? ` • ${f.item.trim()}` : '';
        closeModal();
        await startMission({
          label: `${f.type}${itemLabel}`,
          destLatLng: dest,
          extraLatLng: f.type === 'Troca' ? f.thirdLatLng : null,
          riderCall: true
        });
      }

      // ---------------- SERVIÇOS EXTERNOS DE ENDEREÇOS E ROTAS ----------------
      async function geocodeAddress(query) {
        try {
          const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(
            `${query}, Goiás, Brasil`
          )}`;
          const res = await fetch(url, { headers: { Accept: 'application/json' } });
          if (!res.ok) return null;
          const data = await res.json();
          if (!Array.isArray(data) || !data.length) return null;
          const hit = data[0];
          const shortName = (hit.display_name || query).split(',').slice(0, 2).join(',').trim();
          return {
            label: shortName,
            coords: [parseFloat(hit.lat), parseFloat(hit.lon)]
          };
        } catch (_) {
          return null;
        }
      }

      async function computeRoute(destLatLng, extraLatLng = null) {
        const origin = state.userLatLng || state.anchorLatLng;
        const points = [origin];
        if (extraLatLng) points.push(extraLatLng);
        points.push(destLatLng);

        try {
          const coordsStr = points.map((p) => `${p[1]},${p[0]}`).join(';');
          const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=geojson`);
          if (res.ok) {
            const json = await res.json();
            const line = json?.routes?.[0]?.geometry?.coordinates;
            if (Array.isArray(line) && line.length > 1) {
              state.routePoints = line.map(([lng, lat]) => [lat, lng]);
              return;
            }
          }
        } catch (_) {}

        state.routePoints = points;
      }

      // ---------------- MODAL & GESTO DE ARRASTAR ----------------
      // Update existing DOM nodes instead of remounting the entire window.
      function patchMarkup(container, markup) {
        const template = document.createElement('template');
        template.innerHTML = markup;
        function sync(parent, source) {
          const wanted = Array.from(source.childNodes);
          for (let i = 0; i < wanted.length; i++) {
            const next = wanted[i];
            let current = parent.childNodes[i];
            if (!current) { parent.appendChild(next.cloneNode(true)); continue; }
            if (current.nodeType !== next.nodeType || current.nodeName !== next.nodeName ||
                (current.nodeType === 1 && current.id !== next.id)) {
              parent.replaceChild(next.cloneNode(true), current);
              continue;
            }
            if (current.nodeType !== 1) {
              if (current.nodeValue !== next.nodeValue) current.nodeValue = next.nodeValue;
              continue;
            }
            for (const attr of Array.from(current.attributes)) {
              if (!next.hasAttribute(attr.name)) current.removeAttribute(attr.name);
            }
            for (const attr of Array.from(next.attributes)) {
              if (current.getAttribute(attr.name) !== attr.value) current.setAttribute(attr.name, attr.value);
            }
            if (current instanceof HTMLInputElement && document.activeElement !== current) {
              if (current.value !== next.value) current.value = next.value;
              current.checked = next.checked;
            }
            if (current instanceof HTMLTextAreaElement) {
              if (document.activeElement !== current && current.value !== next.value) current.value = next.value;
            } else sync(current, next);
          }
          while (parent.childNodes.length > wanted.length) parent.lastChild.remove();
        }
        sync(container, template.content);
      }

      function openModal({ iconKind = 'box', title = 'Janela', body = '', footer = '' }) {
        const overlay = document.getElementById('modalOverlay');
        const opening = overlay.classList.contains('hidden');
        const content = document.getElementById('modalContent');
        const sameScreen = !opening && document.getElementById('modalHeading').textContent === title;
        patchMarkup(document.getElementById('modalEmoji'), svgIcon(iconKind, 'w-4 h-4 text-sky-400'));
        document.getElementById('modalHeading').textContent = title;
        if (sameScreen) patchMarkup(content, body);
        else { content.innerHTML = body; content.scrollTop = 0; }

        const bottom = document.getElementById('modalBottom');
        if (footer) {
          patchMarkup(bottom, footer);
          bottom.classList.remove('hidden');
        } else {
          bottom.innerHTML = '';
          bottom.classList.add('hidden');
        }

        const box = document.getElementById('modalBox');
        box.style.transform = '';
        box.classList.remove('modal-float-enter');
        overlay.classList.remove('hidden');
      }

      function closeModal() {
        const box = document.getElementById('modalBox');
        if (box) box.style.transform = '';
        document.getElementById('modalOverlay').classList.add('hidden');
      }

      function bindModalGestures() {
        const overlay = document.getElementById('modalOverlay');
        const box = document.getElementById('modalBox');
        const handle = document.getElementById('modalHandle');
        let startY = 0;
        let currentDeltaY = 0;
        let dragging = false;

        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) closeModal();
        });

        handle.addEventListener('touchstart', (e) => {
          if (!e.touches.length) return;
          startY = e.touches[0].clientY;
          currentDeltaY = 0;
          dragging = true;
          box.style.transition = 'none';
        });

        handle.addEventListener('touchmove', (e) => {
          if (!dragging || !e.touches.length) return;
          const dy = e.touches[0].clientY - startY;
          currentDeltaY = Math.max(0, dy);
          box.style.transform = `translateY(${currentDeltaY}px)`;
        });

        handle.addEventListener('touchend', () => {
          if (!dragging) return;
          dragging = false;
          box.style.transition = '';
          if (currentDeltaY > 90) {
            closeModal();
          } else {
            box.style.transform = '';
          }
          currentDeltaY = 0;
        });
      }

      // ---------------- RENDERIZAÇÃO DO CANVAS E MAPA ----------------
      function ensureMapBuffer(w, h) {
        if (!state.mapBufferCanvas) {
          state.mapBufferCanvas = document.createElement('canvas');
          state.mapBufferCtx = state.mapBufferCanvas.getContext('2d');
        }
        const safeW = Math.max(1, Math.floor(w));
        const safeH = Math.max(1, Math.floor(h));
        if (state.mapBufferCanvas.width !== safeW || state.mapBufferCanvas.height !== safeH) {
          state.mapBufferCanvas.width = safeW;
          state.mapBufferCanvas.height = safeH;
        }
      }

      function drawTileLayer(targetCtx, w, h, tz) {
        const scaleFactor = Math.pow(2, MAP_ZOOM - tz);
        const worldTilePx = TILE_SIZE * scaleFactor;


        const cLat = (state.anchorLatLng[0] * Math.PI) / 180;
        const cTileX = ((state.anchorLatLng[1] + 180) / 360) * Math.pow(2, tz);
        const cTileY = ((1 - Math.log(Math.tan(cLat) + 1 / Math.cos(cLat)) / Math.PI) / 2) * Math.pow(2, tz);

        const viewHalfW = (w * 0.5) / state.zoom;
        const viewHalfH = (h * 0.5) / state.zoom;

        const minWorldX = state.camX - viewHalfW;
        const maxWorldX = state.camX + viewHalfW;
        const minWorldY = state.camY - viewHalfH;
        const maxWorldY = state.camY + viewHalfH;

        const minTx = Math.floor(cTileX + minWorldX / worldTilePx) - 1;
        const maxTx = Math.floor(cTileX + maxWorldX / worldTilePx) + 1;
        const minTy = Math.floor(cTileY + minWorldY / worldTilePx) - 1;
        const maxTy = Math.floor(cTileY + maxWorldY / worldTilePx) + 1;

        for (let ty = minTy; ty <= maxTy; ty++) {
          for (let tx = minTx; tx <= maxTx; tx++) {
            const tileWorldX = (tx - cTileX) * worldTilePx;
            const tileWorldY = (ty - cTileY) * worldTilePx;
            const sx = w * 0.5 + (tileWorldX - state.camX) * state.zoom;
            const sy = h * 0.5 + (tileWorldY - state.camY) * state.zoom;
            const sw = worldTilePx * state.zoom + 0.6;
            const sh = worldTilePx * state.zoom + 0.6;
            const tile = getTile(tx, ty, tz);
            if (tile && tile.loaded) {
              targetCtx.drawImage(tile.img, sx, sy, sw, sh);
            } else {
              // Reuse cached children when zooming out.
              if (tz < 19) {
                const n = Math.pow(2, tz + 1);
                for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
                  const cx = ((tx * 2 + dx) % n + n) % n;
                  const child = state.tiles[`${tz + 1}_${cx}_${ty * 2 + dy}`];
                  if (child && child.loaded) targetCtx.drawImage(child.img, sx + dx * sw / 2, sy + dy * sh / 2, sw / 2, sh / 2);
                }
              }
              // Reuse cached parent tiles while the requested detail loads.
              for (let d = 1; d <= tz; d++) {
                const f = Math.pow(2, d);
                const pz = tz - d;
                const px = Math.floor(tx / f);
                const py = Math.floor(ty / f);
                const n = Math.pow(2, pz);
                const parent = state.tiles[`${pz}_${((px % n) + n) % n}_${py}`];
                if (!parent || !parent.loaded) continue;
                const crop = TILE_SIZE / f;
                targetCtx.drawImage(parent.img, (tx - px * f) * crop, (ty - py * f) * crop, crop, crop, sx, sy, sw, sh);
                break;
              }
            }
          }
        }
      }

      function drawMap(w, h) {
        if (!state.hasMapBuffer) {
          ctx.fillStyle = '#050814';
          ctx.fillRect(0, 0, w, h);
        }

        ensureMapBuffer(w, h);
        const bCtx = state.mapBufferCtx;
        const anchorKey = state.anchorLatLng.join(',');
        const previous = state.previousMapView;
        if (!state.previousMapCanvas) state.previousMapCanvas = document.createElement('canvas');
        const old = state.previousMapCanvas;
        const canReuse = previous && previous.anchorKey === anchorKey && old.width === w && old.height === h;
        bCtx.clearRect(0, 0, w, h);


        const desiredTz = pickTileZoom(state.zoom);
        // A coarse layer stays underneath detailed tiles; missing tiles never paint over it.
        // Keep an overview available even during fast changes of scale.
        const overview = Math.max(0, desiredTz - 4);
        drawTileLayer(bCtx, w, h, overview);
        drawTileLayer(bCtx, w, h, Math.max(0, desiredTz - 2));
        if (canReuse) {
          const ratio = state.zoom / previous.zoom;
          if (ratio >= 0.5 && ratio <= 2) {
            const x = w / 2 + (previous.x - state.camX) * state.zoom - w * ratio / 2;
            const y = h / 2 + (previous.y - state.camY) * state.zoom - h * ratio / 2;
            bCtx.drawImage(old, x, y, w * ratio, h * ratio);
          }
        }
        drawTileLayer(bCtx, w, h, desiredTz);
        // Save only the map, never markers or UI.
        if (old.width !== w || old.height !== h) { old.width = w; old.height = h; }
        const oldCtx = old.getContext('2d');
        oldCtx.clearRect(0, 0, w, h);
        oldCtx.drawImage(state.mapBufferCanvas, 0, 0);
        state.previousMapView = { anchorKey, x: state.camX, y: state.camY, zoom: state.zoom };
        state.activeTileZoom = desiredTz;

        ctx.fillStyle = '#050814';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(state.mapBufferCanvas, 0, 0, w, h);
        state.hasMapBuffer = true;
      }

      function drawRoute(w, h) {
        if (!state.routePoints || state.routePoints.length < 2) return;

        ctx.save();
        ctx.beginPath();
        state.routePoints.forEach((ll, idx) => {
          const pt = latLngToWorld(ll);
          const sx = w * 0.5 + (pt.x - state.camX) * state.zoom;
          const sy = h * 0.5 + (pt.y - state.camY) * state.zoom;
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(2, 6, 23, 0.72)';
        ctx.lineWidth = 9;
        ctx.stroke();

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.restore();
      }

      function drawRouteEndpoints(w, h) {
        if (!state.routePoints || state.routePoints.length < 2) return;
        const endpoints = [state.routePoints[0], state.routePoints[state.routePoints.length - 1]];
        endpoints.forEach((ll, i) => {
          const p = latLngToWorld(ll);
          const x = w / 2 + (p.x - state.camX) * state.zoom;
          const y = h / 2 + (p.y - state.camY) * state.zoom;
          ctx.save(); ctx.fillStyle = i ? '#ea580c' : '#16a34a';
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(i ? 'B' : 'A', x, y); ctx.restore();
        });
      }

      function drawCircularPhoto(photoKey, sx, sy, radius, fallbackColor) {
        const rec = state.markerImages[photoKey];
        ctx.save();
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.clip();

        if (rec && rec.loaded && rec.img.width > 0) {
          const img = rec.img;
          const size = Math.min(img.width, img.height);
          const ox = (img.width - size) * 0.5;
          const oy = (img.height - size) * 0.5;
          ctx.drawImage(img, ox, oy, size, size, sx - radius, sy - radius, radius * 2, radius * 2);
        } else {
          ctx.fillStyle = fallbackColor || '#1e293b';
          ctx.fillRect(sx - radius, sy - radius, radius * 2, radius * 2);
        }
        ctx.restore();
      }

      function storeChipGeometry(s,w,h) {
        const sx=w/2+(s.worldX-state.camX)*state.zoom, sy=h/2+(s.worldY-state.camY)*state.zoom;
        const selected=state.activeMapChipId===s.id;
        const phone=String(s.whatsapp||'').replace(/\D/g,'');
        const actions=[...(phone.length>=10?['whatsapp']:[]),'like','favorite','rating'];
        const width=selected?Math.min( actions.length===4?228:196,w-16):38, height=selected?64:38;
        const x=selected?Math.max(8,Math.min(w-width-8,sx-19)):sx-19;
        const y=sy-height-8;
        const ax=x+62, aw=(width-68-3*(actions.length-1))/actions.length;
        return {sx,sy,x,y,width,height,selected,ax,aw,actions,phone};
      }
      function drawStores(w,h) {
        const stores=[...state.stores.filter(s=>s.id!==state.activeMapChipId),...state.stores.filter(s=>s.id===state.activeMapChipId)];
        for(const s of stores) {
          const g=storeChipGeometry(s,w,h), {x,y,width,height,selected,ax,aw}=g;
          if(g.sx < -60 || g.sx>w+60 || g.sy < -60 || g.sy>h+60) continue;
          ctx.save();
          // Ground shadow stays at the exact geographic anchor.
          ctx.fillStyle='rgba(15,23,42,.20)';
          ctx.beginPath();ctx.ellipse(g.sx,g.sy+2,11,3.5,0,0,Math.PI*2);ctx.fill();
          ctx.fillStyle='rgba(15,23,42,.12)';
          ctx.beginPath();ctx.ellipse(g.sx,g.sy+2,15,5,0,0,Math.PI*2);ctx.fill();
          // Small pointer connects the avatar base to the map coordinate.
          const foot=Math.max(x+9,Math.min(x+width-9,x+(selected?32:19)));
          ctx.fillStyle='#fff';ctx.strokeStyle=s.accent;ctx.lineWidth=1.5;ctx.lineJoin='round';
          ctx.beginPath();ctx.moveTo(foot-7,y+height-1);ctx.lineTo(g.sx,g.sy);ctx.lineTo(foot+7,y+height-1);ctx.closePath();ctx.fill();ctx.stroke();
          ctx.shadowColor='rgba(0,0,0,.28)'; ctx.shadowBlur=8; ctx.shadowOffsetY=3;
          ctx.fillStyle='#fff'; ctx.beginPath(); ctx.roundRect(x,y,width,height,8); ctx.fill();
          ctx.shadowBlur=0; ctx.shadowOffsetY=0;
          ctx.strokeStyle=s.accent; ctx.lineWidth=2; ctx.stroke();
          const size=selected?56:30, px=x+4,py=y+(height-size)/2;
          ctx.save();ctx.beginPath();ctx.roundRect(px,py,size,size,6);ctx.clip();
          const rec=state.markerImages[s.id];
          if(rec&&rec.loaded&&rec.img.width){const im=rec.img,z=Math.min(im.width,im.height);ctx.drawImage(im,(im.width-z)/2,(im.height-z)/2,z,z,px,py,size,size);}
          else {ctx.fillStyle=s.accent;ctx.fillRect(px,py,size,size);}
          ctx.restore();
          if(selected){
            ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle='#0f172a';ctx.font='600 11px sans-serif';ctx.fillText(s.name,ax,y+8,Math.max(10,width-90));
            ctx.fillStyle='#64748b';ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('×',x+width-13,y+13);
            const rating=(state.storeRatings||{})[s.id];
            const icons={whatsapp:'☎',like:state.likedStores[s.id]?'♥':'♡',favorite:state.favoriteStores[s.id]?'▣':'▢',rating:rating?String(rating)+'★':'☆'};
            const colors={whatsapp:'#16a34a',like:'#e11d48',favorite:'#475569',rating:'#d97706'};
            g.actions.forEach((action,i)=>{const bx=ax+i*(aw+3);ctx.fillStyle=action==='whatsapp'?'#dcfce7':'#f1f5f9';ctx.beginPath();ctx.roundRect(bx,y+29,aw,29,5);ctx.fill();ctx.fillStyle=colors[action];ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(icons[action],bx+aw/2,y+43.5);});
          }
          ctx.restore();
        }
      }
      function rateMapStore(id) {
        const store=state.stores.find(s=>s.id===id);if(!store)return;
        if(!window.LevazRating)return rateMapStoreLegacy(id);
        window.LevazRating({store,initialRating:(state.storeRatings||{})[id]||0,onFallback:()=>rateMapStoreLegacy(id),onSave:rating=>{(state.storeRatings ||= {})[id]=rating;toast('Avaliação registrada nesta sessão');}});
      }
      function rateMapStoreLegacy(id) {
        const s=state.stores.find(s=>s.id===id);if(!s)return;
        document.getElementById('store-rating-dialog')?.remove();
        const dialog=document.createElement('dialog');
        dialog.id='store-rating-dialog';
        dialog.style.cssText='width:min(340px,calc(100% - 32px));border:1px solid #e2e8f0;border-radius:20px;padding:22px;background:#fff;color:#0f172a;text-align:center;box-shadow:0 20px 60px #0005';
        dialog.innerHTML='<style>#store-rating-dialog::backdrop{background:#0f172a88}#store-rating-dialog button:focus-visible{outline:2px solid #059669;outline-offset:2px}</style><div style="display:flex;justify-content:flex-end"><button type="button" data-close aria-label="Fechar" style="font-size:24px;color:#64748b;line-height:1">×</button></div><h2 style="font-size:18px;font-weight:800">Avaliar estabelecimento</h2><p data-name style="font-size:13px;color:#64748b;margin:6px 0 16px"></p><div data-stars style="display:flex;justify-content:center;gap:3px"></div><p data-description style="min-height:22px;font-size:13px;color:#64748b;margin:12px 0"></p><button type="button" data-save style="width:100%;background:#075e54;color:white;border-radius:10px;padding:12px;font-weight:700">Salvar avaliação</button>';
        dialog.querySelector('[data-name]').textContent=s.name;
        let rating=(state.storeRatings||{})[id]||0;
        const stars=dialog.querySelector('[data-stars]'), save=dialog.querySelector('[data-save]');
        const labels=['Toque nas estrelas','Muito ruim','Ruim','Regular','Muito bom','Excelente'];
        function paint(){
          [...stars.children].forEach((button,i)=>{button.style.color=i<rating?'#f59e0b':'#94a3b8';button.textContent=i<rating?'★':'☆';button.setAttribute('aria-pressed',String(i<rating));});
          dialog.querySelector('[data-description]').textContent=labels[rating];save.disabled=!rating;save.style.opacity=rating?'1':'.45';
        }
        for(let i=1;i<=5;i++){const button=document.createElement('button');button.type='button';button.style.cssText='font-size:36px;line-height:1.2;width:48px;min-height:48px';button.setAttribute('aria-label',i+' estrelas');button.onclick=()=>{rating=i;paint();};stars.appendChild(button);}
        dialog.querySelector('[data-close]').onclick=()=>dialog.close();
        save.onclick=()=>{if(!rating)return;(state.storeRatings ||= {})[id]=rating;dialog.close();toast('Avaliação registrada nesta sessão');};
        dialog.addEventListener('close',()=>dialog.remove(),{once:true});
        document.body.appendChild(dialog);paint();dialog.showModal();
      }

      function drawUserMarker(w, h) {
        const pt = latLngToWorld(state.userLatLng);
        const sx = w * 0.5 + (pt.x - state.camX) * state.zoom;
        const sy = h * 0.5 + (pt.y - state.camY) * state.zoom;
        if (sx < -50 || sy < -50 || sx > w + 50 || sy > h + 50) return;
        const real = state.hasRealLocation;
        const color = real ? '#2563eb' : '#64748b';
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const phase = reduced ? 0.3 : (performance.now() % 2200) / 2200;
        ctx.save();
        if (real) {
          const accuracy = Math.min(100, Math.max(18, (state.gpsAccuracy || 0) * Math.pow(2, MAP_ZOOM) * TILE_SIZE / (40075016.686 * Math.cos(state.userLatLng[0] * Math.PI / 180)) * state.zoom));
          ctx.fillStyle = 'rgba(37,99,235,0.09)';
          ctx.beginPath(); ctx.arc(sx, sy, accuracy, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 0.32 * (1 - phase);
          ctx.strokeStyle = color; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(sx, sy, 12 + phase * 24, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.shadowColor = 'rgba(15,23,42,0.35)'; ctx.shadowBlur = 7;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = color; ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();
        const label = real ? 'Você está aqui' : 'Localização de referência';
        ctx.font = '600 11px sans-serif';
        const tw = ctx.measureText(label).width + 16;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(sx - tw / 2, sy + 18, tw, 22, 11); ctx.fill();
        ctx.fillStyle = '#334155'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, sx, sy + 29);
        ctx.restore();
      }

      function drawParticles(w, h) {
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const p = state.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.03;
          if (p.life <= 0) {
            state.particles.splice(i, 1);
            continue;
          }
          const sx = w * 0.5 + (p.x - state.camX) * state.zoom;
          const sy = h * 0.5 + (p.y - state.camY) * state.zoom;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      function renderScene() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        drawMap(w, h);
        drawRoute(w, h);
        drawRouteEndpoints(w, h);
        drawUserMarker(w, h);
        drawStores(w, h);
        drawParticles(w, h);
      }

      function loop() {
        state.pulse += 0.06;
        state.camX += (state.targetCamX - state.camX) * 0.16;
        state.camY += (state.targetCamY - state.camY) * 0.16;
        state.zoom *= Math.pow(state.targetZoom / state.zoom, 0.24);
        if (Math.abs(Math.log(state.targetZoom / state.zoom)) < 0.001) state.zoom = state.targetZoom;

        detectNearestCity();
        renderScene();
        requestAnimationFrame(loop);
      }

      // ---------------- EVENTOS DE INTERAÇÃO COM O MAPA ----------------
      function bindCanvasEvents() {
        canvas.addEventListener('mousedown', (e) => {
          state.isPanning = true;
          state.panMoved = false;
          state.lastX = e.clientX;
          state.lastY = e.clientY;
        });

        window.addEventListener('mousemove', (e) => {
          if (!state.isPanning) return;
          const dx = e.clientX - state.lastX;
          const dy = e.clientY - state.lastY;
          if (Math.abs(dx) > 3 || Math.abs(dy) > 3) state.panMoved = true;
          state.lastX = e.clientX;
          state.lastY = e.clientY;
          state.targetCamX -= dx / state.zoom;
          state.targetCamY -= dy / state.zoom;
        });

        window.addEventListener('mouseup', () => {
          state.isPanning = false;
        });

        canvas.addEventListener('click', (e) => {
          if (state.panMoved) return;
          const rect = canvas.getBoundingClientRect();
          const cx = e.clientX - rect.left;
          const cy = e.clientY - rect.top;
          const w = window.innerWidth;
          const h = window.innerHeight;

          const selected=state.stores.find(s=>s.id===state.activeMapChipId);
          if(selected){
            const g=storeChipGeometry(selected,w,h);
            if(cx>=g.x&&cx<=g.x+g.width&&cy>=g.y&&cy<=g.y+g.height){
              if(cy<=g.y+27&&cx>=g.x+g.width-27){state.activeMapChipId=null;return;}
              if(cy>=g.y+29&&cx>=g.ax){
                const i=Math.floor((cx-g.ax)/(g.aw+3));
                const action=g.actions[i];
                if(action==='whatsapp')window.open('https://wa.me/'+g.phone,'_blank','noopener');
                if(action==='like')state.likedStores[selected.id]=!state.likedStores[selected.id];
                if(action==='favorite')state.favoriteStores[selected.id]=!state.favoriteStores[selected.id];
                if(action==='rating')rateMapStore(selected.id);
              }else {state.activeMapChipId=null;openSingleStore(selected.id);}
              return;
            }
          }
          for(let i=state.stores.length-1;i>=0;i--){
            const s=state.stores[i],g=storeChipGeometry(s,w,h);
            if(cx>=g.x&&cx<=g.x+g.width&&cy>=g.y&&cy<=g.y+g.height){state.activeMapChipId=s.id;return;}
          }
          state.activeMapChipId = null;
        });

        canvas.addEventListener(
          'wheel',
          (e) => {
            e.preventDefault();
            zoom(e.deltaY < 0 ? 0.15 : -0.15);
          },
          { passive: false }
        );

        canvas.addEventListener(
          'touchstart',
          (e) => {
            if (e.touches.length === 1) {
              state.isPanning = true;
              state.panMoved = false;
              state.pinchStartDist = null;
              state.lastX = e.touches[0].clientX;
              state.lastY = e.touches[0].clientY;
            } else if (e.touches.length === 2) {
              state.isPanning = false;
              const dx = e.touches[0].clientX - e.touches[1].clientX;
              const dy = e.touches[0].clientY - e.touches[1].clientY;
              state.pinchStartDist = Math.hypot(dx, dy);
              state.pinchStartZoom = state.targetZoom;
            }
          },
          { passive: true }
        );

        canvas.addEventListener(
          'touchmove',
          (e) => {
            if (e.touches.length === 1 && state.isPanning) {
              const x = e.touches[0].clientX;
              const y = e.touches[0].clientY;
              const dx = x - state.lastX;
              const dy = y - state.lastY;
              if (Math.abs(dx) > 3 || Math.abs(dy) > 3) state.panMoved = true;
              state.lastX = x;
              state.lastY = y;
              state.targetCamX -= dx / state.zoom;
              state.targetCamY -= dy / state.zoom;
            } else if (e.touches.length === 2 && state.pinchStartDist) {
              const dx = e.touches[0].clientX - e.touches[1].clientX;
              const dy = e.touches[0].clientY - e.touches[1].clientY;
              const dist = Math.hypot(dx, dy);
              const factor = dist / state.pinchStartDist;
              state.targetZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, state.pinchStartZoom * factor));
              scheduleTileZoomUpdate();
            }
          },
          { passive: true }
        );

        canvas.addEventListener('touchend', (e) => {
          if (e.touches.length < 2) state.pinchStartDist = null;
          if (e.touches.length === 0) state.isPanning = false;
        });
      }

      // ---------------- EXECUÇÃO SIMULADA DE PEDIDOS ----------------
      async function startMission({ label, destLatLng, extraLatLng = null, riderCall = false }) {
        clearInterval(state.questTimer);
        await computeRoute(destLatLng, extraLatLng);

        const orderId = `PED-${Math.floor(105 + Math.random() * 890)}`;
        const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        const newOrder = {
          id: orderId,
          title: label,
          vehicle: riderCall ? (VEHICLES[state.flow.vehicle]?.name || 'Moto Expressa') : 'Rota Local',
          status: 'Em andamento',
          reward: '+25 XP • +35 moedas',
          time: `Hoje, ${now}`
        };
        state.orders.unshift(newOrder);

        const badge = document.getElementById('activeQuestBadge');
        const stages = riderCall
          ? ['Chamando motoboy • 25%', 'Motoboy a caminho • 65%', 'Chegou ao destino • 100%']
          : ['Aceito • 30%', 'Em Rota • 70%', 'Concluído • 100%'];
        let stepIdx = 0;

        if (badge) {
          badge.textContent = `${label} (${stages[0]})`;
          badge.classList.remove('hidden');
        }

        const worldDest = latLngToWorld(destLatLng);
        addParticles(worldDest.x, worldDest.y, '#34d399', 18);

        state.questTimer = setInterval(() => {
          stepIdx += 1;
          if (stepIdx < stages.length) {
            if (badge) badge.textContent = `${label} (${stages[stepIdx]})`;
            toast(stages[stepIdx]);
          } else {
            clearInterval(state.questTimer);
            newOrder.status = 'Concluído';
            rewardPlayer(25, 35);
            state.routePoints = null;
            if (badge) badge.classList.add('hidden');
            toast('Rota concluída • +25 XP e +35 moedas');
          }
        }, 2600);
      }

      // ---------------- CARRINHO E PEDIDOS DE LOJAS ----------------
      function changeCartDetail(storeId, itemId, photoIdx, delta) {
        if (!state.cart[storeId]) state.cart[storeId] = {};
        const next = (state.cart[storeId][itemId] || 0) + delta;
        if (next <= 0) delete state.cart[storeId][itemId];
        else state.cart[storeId][itemId] = next;
        openItemDetail(storeId, itemId, photoIdx);
      }

      function changeCart(storeId, itemId, delta) {
        if (!state.cart[storeId]) state.cart[storeId] = {};
        const next = (state.cart[storeId][itemId] || 0) + delta;
        if (next <= 0) delete state.cart[storeId][itemId];
        else state.cart[storeId][itemId] = next;
        openSingleStore(storeId);
      }

      async function sendStoreOrder(storeId) {
        const store = state.stores.find((s) => s.id === storeId);
        if (!store) return;
        const count = Object.values(state.cart[store.id] || {}).reduce((a, b) => a + b, 0);
        state.cart[store.id] = {};
        closeStoreProfile();
        closeModal();
        await startMission({
          label: `Rota ${store.name} (${count || 1}x)`,
          destLatLng: store.latLng
        });
      }

      // ---------------- INICIALIZAÇÃO ----------------
      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ensureMapBuffer(w, h);
      }

      function init() {
        resize();
        updateHud();
        bindCanvasEvents();
        bindModalGestures();

        loadMarkerPhoto('user_avatar', state.userAvatarUrl, 'Voce');
        state.stores = createNearbyStores(state.anchorLatLng);
        refreshStoresPositions();

        if (navigator.geolocation) {
          try {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                const coords = [pos.coords.latitude, pos.coords.longitude];
                state.userLatLng = coords;
                state.hasRealLocation = true;
                state.gpsAccuracy = pos.coords.accuracy;
                state.flow.originLatLng = [...coords];
                setAnchor(coords, 'Localização atual carregada');
              },
              () => {},
              { enableHighAccuracy: false, timeout: 2500, maximumAge: 60000 }
            );
          } catch (_) {}
        }

        requestAnimationFrame(loop);
      }

      if(document.readyState === 'loading') window.addEventListener('DOMContentLoaded', init, {once:true}); else queueMicrotask(init);
      window.addEventListener('resize', () => {
        resize();
        refreshStoresPositions();
      });

      return {
        zoom,
        focusUser,
        goHome,
        openOrdersList,
        openProfile,
        recenterGoiania,
        focusCity,
        locateUser,
        openDeliveryFlow,
        setFlowType,
        goFlowStep,
        searchFlowField,
        setVehicle,
        openPixScreen,
        closePixScreen,
        copyPix,
        finishFlow,
        openStoresList,
        openSingleStore,
        openStoreQuickCard,
        toggleLikeStore,
        toggleFavoriteStore,
        closeStoreProfile,
        openItemDetail,
        changeCartDetail,
        changeCart,
        sendStoreOrder,
        closeModal,
        _setFlowField
      };
    })();
  
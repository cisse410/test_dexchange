# 💸 Mini-API de Gestion de Transferts

> Test Backend DEXCHANGE – NestJS

Une API RESTful complète pour gérer des transferts d'argent avec authentification par API Key, règles métier, simulation de traitement, et logs d'audit.

![NestJS](https://img.shields.io/badge/NestJS-11.0-E0234E?style=flat&logo=nestjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript)
![Node](https://img.shields.io/badge/Node.js-18+-339933?style=flat&logo=node.js)

---

## 📋 Table des matières

- [Fonctionnalités](#-fonctionnalités)
- [Architecture](#-architecture)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Démarrage](#-démarrage)
- [Documentation API](#-documentation-api)
- [Exemples d'utilisation](#-exemples-dutilisation)
- [Flow métier](#-flow-métier)
- [Tests](#-tests)
- [Choix techniques](#-choix-techniques)
- [Améliorations futures](#-améliorations-futures)

---

## ✨ Fonctionnalités

### 🔐 Authentification
- **API Key** via header `x-api-key`
- Validation stricte avec rejets 401 (pas de clé) et 403 (clé invalide)
- Stockage in-memory des clés valides

### 💼 Gestion des transferts
- **POST /transfers** : Création avec calcul automatique des frais
- **GET /transfers** : Liste paginée (cursor-based) avec filtres avancés
- **GET /transfers/:id** : Récupération d'un transfert spécifique
- **POST /transfers/:id/process** : Simulation de traitement (70% success, 30% failed)
- **POST /transfers/:id/cancel** : Annulation d'un transfert PENDING

### 📊 Règles métier
- **Calcul des frais** : 0.8% arrondi au supérieur, min 100 XOF, max 1500 XOF
- **Génération de référence** : Format `TRF-YYYYMMDD-XXXX` unique
- **Machine à états** : PENDING → PROCESSING → SUCCESS/FAILED ou CANCELED
- **Gestion des conflits** : HTTP 409 si transition impossible

### 🔍 Filtres et pagination
- Filtres : `status`, `channel`, `minAmount`, `maxAmount`, `q` (recherche)
- Pagination **cursor-based** (performant, pas de doublons)
- Limite configurable (max 50 résultats par page)

### 📝 Logs d'audit
- Traçabilité complète de toutes les actions
- Actions : TRANSFER_CREATED, TRANSFER_PROCESSING, TRANSFER_SUCCESS, TRANSFER_FAILED, TRANSFER_CANCELED
- Timestamp + metadata pour chaque événement

### 📖 Documentation Swagger
- Interface interactive à `/api/docs`
- Tous les endpoints documentés
- Authentification API Key intégrée

---

## 🏗️ Architecture

```
src/
├── common/
│   └── guards/
│       └── api-key.guard.ts          # Guard d'authentification
├── transfers/
│   ├── dto/
│   │   ├── create-transfer.dto.ts    # DTO de création
│   │   └── query-transfers.dto.ts    # DTO de filtrage
│   ├── entities/
│   │   └── transfer.entity.ts        # Entité Transfer + Enums
│   ├── transfers.controller.ts       # Controller REST
│   ├── transfers.service.ts          # Logique métier
│   ├── transfers.repository.ts       # Couche d'accès données (in-memory)
│   ├── provider.simulator.ts         # Simulation provider externe
│   └── transfers.module.ts           # Module NestJS
├── audit/
│   ├── audit.service.ts              # Service de logs
│   └── audit.module.ts               # Module Audit
└── main.ts                           # Point d'entrée
```

---

## 🚀 Installation

### Prérequis
- **Node.js** >= 18
- **pnpm** >= 9

### Cloner le projet
```bash
git clone <votre-repo>
cd test_dexchange
```

### Installer les dépendances
```bash
pnpm install
```

---

## ⚙️ Configuration

### 1. Variables d'environnement

Copiez le fichier `.env.example` en `.env` :

```bash
cp .env.example .env
```

Contenu du `.env` :
```env
PORT=3030
API_KEY=demo-api-key-123
```

### 2. Clés API valides

Par défaut, 4 clés sont acceptées :
- `montestkey`
- `anothertestkey`
- `onemore`
- La clé définie dans `process.env.API_KEY`

📍 **Localisation** : [src/common/guards/api-key.guard.ts](src/common/guards/api-key.guard.ts#L13-17)

---

## 🎬 Démarrage

### Mode développement (avec rechargement auto)
```bash
pnpm run start:dev
```

L'API sera accessible sur **http://localhost:3030**

### Mode production
```bash
pnpm run build
pnpm run start:prod
```

### Accéder à la documentation Swagger
Ouvrez votre navigateur : **http://localhost:3030/api/docs**

![API Key Swagger](public/images/api-key-1.png)

---

## 📚 Documentation API

### Base URL
```
http://localhost:3030/api/v1
```

### Authentification

Toutes les routes nécessitent le header :
```
x-api-key: montestkey
```

---

### 📍 Endpoints

#### 1. Créer un transfert

```http
POST /api/v1/transfers
```

**Body** :
```json
{
  "amount": 12500,
  "currency": "XOF",
  "channel": "WAVE",
  "recipient": {
    "phone": "+221770000000",
    "name": "Jane Doe"
  },
  "metadata": {
    "orderId": "ABC-123"
  }
}
```

**Réponse** (201) :
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "reference": "TRF-20250131-0001",
  "amount": 12500,
  "currency": "XOF",
  "channel": "WAVE",
  "recipient": {
    "phone": "+221770000000",
    "name": "Jane Doe"
  },
  "metadata": { "orderId": "ABC-123" },
  "fees": 100,
  "total": 12600,
  "status": "PENDING",
  "createdAt": "2025-01-31T14:30:00.000Z",
  "updatedAt": "2025-01-31T14:30:00.000Z"
}
```

![Create Transfer](public/images/create-transfer.png)

---

#### 2. Liste des transferts

```http
GET /api/v1/transfers?limit=10&status=PENDING&channel=WAVE
```

**Query params** :
- `limit` (number, max 50) : Nombre de résultats
- `cursor` (string) : Cursor pour la pagination
- `status` (string) : PENDING, PROCESSING, SUCCESS, FAILED, CANCELED
- `channel` (string) : WAVE, OM, MOOV
- `minAmount` (number)
- `maxAmount` (number)
- `q` (string) : Recherche dans reference/nom

**Réponse** (200) :
```json
{
  "items": [
    { /* transfer 1 */ },
    { /* transfer 2 */ }
  ],
  "nextCursor": "NTUwZTg0MDAtZTI5Yi00MWQ0...",
  "total": 15
}
```

![Retrieve Transfers](public/images/retrieve-transfer.png)

**Avec filtres** :

![Retrieve with Filter](public/images/retrieve-transfer-with-filter.png)

---

#### 3. Récupérer un transfert

```http
GET /api/v1/transfers/:id
```

**Réponse** (200) :
```json
{
  "id": "550e8400-...",
  "reference": "TRF-20250131-0001",
  "status": "PENDING",
  ...
}
```

![Retrieve Single Transfer](public/images/retrieve-single-transfer.png)

**Erreur 404** :

![Transfer Not Found](public/images/retrieve-transfer-with-no-existing-id.png)

---

#### 4. Traiter un transfert

```http
POST /api/v1/transfers/:id/process
```

**Comportement** :
- Délai de 2-3 secondes (simulation réseau)
- 70% de chance → SUCCESS + `providerRef`
- 30% de chance → FAILED + `errorCode`

**Réponse SUCCESS** (200) :
```json
{
  "id": "550e8400-...",
  "status": "SUCCESS",
  "providerRef": "WAVE-1738338000123-4567",
  ...
}
```

![Process Success](public/images/process-transfer-success.png)

**Réponse FAILED** (200) :
```json
{
  "id": "550e8400-...",
  "status": "FAILED",
  "errorCode": "INSUFFICIENT_FUNDS",
  ...
}
```

![Process Failed - Insufficient Funds](public/images/process-transfer-failed-insufficient-funds.png)

**Erreur 409 Conflict** :

![Process Failed Conflict](public/images/process-transfer-failed-confilict.png)

---

#### 5. Annuler un transfert

```http
POST /api/v1/transfers/:id/cancel
```

**Règle** : Uniquement les transferts `PENDING` peuvent être annulés.

**Réponse** (200) :
```json
{
  "id": "550e8400-...",
  "status": "CANCELED",
  ...
}
```

![Cancel Transfer](public/images/process-transfer-cancel.png)

**Erreur 409** :

![Cancel Conflict](public/images/process-transfer-cancel-confilicting.png)

---

## 🔄 Flow métier

### Machine à états

```
┌─────────┐
│ PENDING │ (création)
└────┬────┘
     │
     ├─ POST /cancel ──────────────────┐
     │                                  │
     ├─ POST /process                   │
     │                                  │
     ▼                                  ▼
┌───────────┐                     ┌──────────┐
│PROCESSING │                     │ CANCELED │
└─────┬─────┘                     └──────────┘
      │                                (final)
      ├─ 70% success
      │
      ▼
┌─────────┐         ┌────────┐
│ SUCCESS │   30%   │ FAILED │
└─────────┘         └────────┘
  (final)             (final)
```

### Calcul des frais

```javascript
fees = Math.ceil(amount * 0.008)  // 0.8% arrondi au supérieur
fees = Math.max(fees, 100)        // Minimum 100 XOF
fees = Math.min(fees, 1500)       // Maximum 1500 XOF
total = amount + fees
```

**Exemples** :
| Montant | 0.8% | Après min/max | Total |
|---------|------|---------------|-------|
| 5 000   | 40   | 100           | 5 100 |
| 12 500  | 100  | 100           | 12 600 |
| 50 000  | 400  | 400           | 50 400 |
| 200 000 | 1 600| 1 500         | 201 500 |

---

## 🧪 Exemples d'utilisation

### Avec cURL

```bash
# 1. Créer un transfert
curl -X POST http://localhost:3030/api/v1/transfers \
  -H "Content-Type: application/json" \
  -H "x-api-key: montestkey" \
  -d '{
    "amount": 20000,
    "currency": "XOF",
    "channel": "WAVE",
    "recipient": {"phone": "+221770000001", "name": "Alice"}
  }'

# 2. Lister les transferts
curl -H "x-api-key: montestkey" \
  "http://localhost:3030/api/v1/transfers?limit=5"

# 3. Traiter un transfert
curl -X POST -H "x-api-key: montestkey" \
  "http://localhost:3030/api/v1/transfers/550e8400-.../process"

# 4. Annuler un transfert
curl -X POST -H "x-api-key: montestkey" \
  "http://localhost:3030/api/v1/transfers/550e8400-.../cancel"
```

### Logs d'audit

Les logs s'affichent dans la console :

![Audit Logs](public/images/audit-init.png)

![Audit Process Transfer](public/images/audit-process-transfer.png)

---

## 🛠️ Choix techniques

### 1. **Stockage in-memory (Map)**
**Pourquoi ?**
- ✅ Développement rapide (pas de DB à configurer)
- ✅ Facilite les tests
- ✅ Facile à migrer vers MongoDB/PostgreSQL

**Migration future** :
```typescript
// Remplacer TransfersRepository par TypeORM/Prisma
@Entity()
export class Transfer {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  // ...
}
```

---

### 2. **Pagination cursor-based**
**Pourquoi ?**
- ✅ Pas de problème si données ajoutées entre deux pages
- ✅ Plus performant que offset/limit pour grandes collections
- ✅ Pas de doublons

**Alternatives considérées** :
- ❌ Offset/limit : problèmes de cohérence
- ❌ Page number : risque de doublons

---

### 3. **Validation avec class-validator**
**Pourquoi ?**
- ✅ Déclaratif et lisible
- ✅ Erreurs claires pour le client
- ✅ Intégration Swagger automatique

**Exemple** :
```typescript
export class CreateTransferDto {
  @ApiProperty()
  @IsNumber()
  @Min(1)
  amount: number;
}
```

---

### 4. **Simulation asynchrone du provider**
**Pourquoi ?**
- ✅ Réaliste (délai 2-3s comme un vrai appel API)
- ✅ Teste la gestion async/await
- ✅ Permet de voir les logs d'audit en temps réel

**Code** :
```typescript
await this.sleep(2000 + Math.random() * 1000);
```

---

## 🚀 Améliorations futures

### Si j'avais plus de temps (par priorité) :

#### 🔥 Haute priorité
1. **Base de données réelle**
   - Persistance des données
   - Transactions pour garantir la cohérence

2. **Webhooks** pour notifier les clients
   - Notification asynchrone des changements d'état

3. **Rate limiting** par API Key
   - Éviter les abus (ex: 100 requêtes/minute)

#### ⚡ Moyenne priorité
4. **Providers réels** (adapters WAVE, OM, Moov)

5. **Seeds** pour données de test
   ```bash
   pnpm run seed
   ```

#### 💡 Basse priorité
6. **Docker Compose**
   ```yaml
   services:
     api:
       build: .
       ports:
         - "3000:3000"
     db:
       image: postgres:15
   ```

7. **CI/CD** (GitHub Actions)
    - Tests automatiques sur chaque PR
    - Déploiement automatique

8. **Monitoring** (Prometheus + Grafana)
    - Métriques : nombre de transferts, taux de succès, latence

9. **Soft delete** au lieu de suppression
    - Archivage des transferts

---

## 📞 Contact

- **Auteur** : Issakha CISSE
- **GitHub** : [Issakha](https://github.com/cisse410)
- **LinkedIn** : [Issakha](https://linkedin.com/in/issakha-cisse)

---

## 📄 Licence

Ce projet est un test technique et n'a pas de licence publique.

---

## 🙏 Remerciements

- [NestJS](https://nestjs.com/) pour le framework
- [Swagger](https://swagger.io/) pour la documentation API
- L'équipe [DEXCHANGE GROUP](https://dexchange.sn/) pour le test technique stimulant !

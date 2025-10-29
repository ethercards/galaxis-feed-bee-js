"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bee_js_1 = require("@ethersphere/bee-js");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const api_1 = __importDefault(require("./api"));
const ethers_1 = require("ethers");
class BeePlus extends bee_js_1.Bee {
    static create(beeUrl, batchId, headers) {
        return new BeePlus(beeUrl || process.env.BEE_URL || '', batchId || process.env.BATCH_ID || '', headers);
    }
    static initWallet() {
        const packageName = 'galaxis-feed-be-js';
        const configDir = path_1.default.resolve(process.cwd(), '.config', packageName);
        const walletFilePath = path_1.default.join(configDir, 'wallet.json');
        if (!fs_1.default.existsSync(configDir)) {
            fs_1.default.mkdirSync(configDir, { recursive: true });
            console.log(`Created directory: ${configDir}`);
        }
        let wallet;
        if (fs_1.default.existsSync(walletFilePath)) {
            const walletData = fs_1.default.readFileSync(walletFilePath, 'utf-8');
            wallet = JSON.parse(walletData);
        }
        else {
            wallet = ethers_1.Wallet.createRandom();
            const walletData = JSON.stringify({ address: wallet.address, privateKey: wallet.privateKey });
            fs_1.default.writeFileSync(walletFilePath, walletData, 'utf-8');
        }
        if (process.env.ENV === 'development') {
            console.log('Wallet:', wallet);
        }
        return wallet;
    }
    constructor(beeUrl, batchId, headers) {
        if (!beeUrl || !batchId) {
            throw new Error('Bee URL and batch ID are required');
        }
        const wallet = BeePlus.initWallet();
        let options = {
            signer: wallet.privateKey,
        };
        if (headers && Object.keys(headers).length > 0) {
            options = Object.assign(Object.assign({}, options), { headers });
        }
        super(beeUrl, options);
        this.keyData = { owner: '', signer: '' };
        this.postageBatchId = '';
        this.manifestReference = '';
        this.wallet = null;
        this.wallet = wallet;
        this.keyData = {
            owner: wallet.address,
            signer: wallet.privateKey
        };
        this.postageBatchId = batchId;
        this.api = new api_1.default();
    }
    /**
     * Creates a postage batch using bee-js wrapper (does not return txHash).
     *
     * Note: txHash is not available in bee-js v10, will be empty string.
     * For txHash, use createPostageBatchWithTxHash() instead.
     *
     * @param amount - Amount of BZZ tokens
     * @param depth - Batch depth
     * @param options - Optional postage batch options
     * @returns CreatePostageBatchResponse with batchID and empty txHash
     */
    buyPostageBatch(amount, depth, options) {
        const _super = Object.create(null, {
            createPostageBatch: { get: () => super.createPostageBatch }
        });
        return __awaiter(this, void 0, void 0, function* () {
            const batch = yield _super.createPostageBatch.call(this, amount, depth, options);
            return {
                batchID: batch.toHex(),
                txHash: '' // bee-js v10 doesn't return txHash directly
            };
        });
    }
    /**
     * Creates a postage batch using direct API call (returns txHash).
     *
     * This method calls the Bee node REST API directly to get the transaction hash.
     * Use this if you need the txHash for tracking the transaction.
     * Maintains backward compatibility with code that needs txHash.
     *
     * @param amount - Amount of BZZ tokens as string
     * @param depth - Batch depth as number
     * @returns CreatePostageBatchResponse with batchID and txHash
     */
    createPostageBatchWithTxHash(amount, depth) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.api.createPostageBatch(amount, depth);
        });
    }
    fetchPostageBatch() {
        return __awaiter(this, void 0, void 0, function* () {
            const batch = yield this.getPostageBatch(this.postageBatchId);
            return batch;
        });
    }
    upload(file) {
        return __awaiter(this, void 0, void 0, function* () {
            const fileName = path_1.default.basename(file);
            const data = fs_1.default.readFileSync(file);
            const result = yield this.uploadFile(this.postageBatchId, data, fileName);
            console.log('Upload file result:', result);
            return result;
        });
    }
    // usage: writeFeed('file.txt', '/my-topic')
    writeFeed(file, rawTopic) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.wallet || !this.signer) {
                throw new Error('Wallet not found');
            }
            const topic = bee_js_1.Topic.fromString(rawTopic);
            console.log('Feed topic:', topic.toHex());
            const result = yield this.upload(file);
            // Use the Bee class makeFeedWriter method (signer is optional, uses this.signer by default)
            const feedWriter = this.makeFeedWriter(topic);
            yield feedWriter.uploadReference(this.postageBatchId, result.reference);
            console.log('Feed update uploaded');
            // Create feed manifest so it can be resolved through /bzz endpoint
            const manifestRef = yield this.createFeedManifest(this.postageBatchId, topic, new bee_js_1.EthAddress(this.wallet.address));
            const resultUrl = `/bzz/${manifestRef.toHex()}`;
            console.log('Feed manifest URL:', resultUrl);
            return resultUrl;
        });
    }
    // Helper to make a feed reader - delegates to Bee class method
    createFeedReader(topic) {
        if (!this.wallet) {
            throw new Error('Wallet not found');
        }
        const topicBytes = bee_js_1.Topic.fromString(topic);
        const owner = new bee_js_1.EthAddress(this.wallet.address);
        return this.makeFeedReader(topicBytes, owner);
    }
}
exports.default = BeePlus;

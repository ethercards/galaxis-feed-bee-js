import { Bee, BeeOptions, PostageBatch, UploadResult, Topic, NumberString, PostageBatchOptions, EthAddress } from "@ethersphere/bee-js";
import fs from 'fs';
import path from 'path';
import Api from "./api";
import { CreatePostageBatchResponse, KeyData, ManifestReference } from "./types";
import { HDNodeWallet, Wallet } from "ethers";

class BeePlus extends Bee {
    keyData: KeyData = { owner: '', signer: '' };
    postageBatchId: string = '';
    manifestReference: string = '';
    wallet: HDNodeWallet | null = null;
    private api: Api;

    static create(beeUrl?: string, batchId?: string, headers?: Record<string, string>): BeePlus {
        return new BeePlus(beeUrl || process.env.BEE_URL || '', batchId || process.env.BATCH_ID || '', headers);
    }

    static initWallet(): HDNodeWallet {
        const packageName = 'galaxis-feed-be-js';
        const configDir = path.resolve(process.cwd(), '.config', packageName);
        const walletFilePath = path.join(configDir, 'wallet.json');

        if (!fs.existsSync(configDir)) {
            fs.mkdirSync(configDir, { recursive: true });
            console.log(`Created directory: ${configDir}`);
        }

        let wallet: HDNodeWallet;

        if (fs.existsSync(walletFilePath)) {
            const walletData = fs.readFileSync(walletFilePath, 'utf-8');
            wallet = JSON.parse(walletData);
        } else {
            wallet = Wallet.createRandom();
            const walletData = JSON.stringify({ address: wallet.address, privateKey: wallet.privateKey });
            fs.writeFileSync(walletFilePath, walletData, 'utf-8');
        }

        if (process.env.ENV === 'development') {
            console.log('Wallet:', wallet);
        }

        return wallet;
    }

    constructor(beeUrl: string, batchId: string, headers?: Record<string, string>) {
        if (!beeUrl || !batchId) {
            throw new Error('Bee URL and batch ID are required');
        }
        const wallet = BeePlus.initWallet();

        let options: BeeOptions = {
            signer: wallet.privateKey,
        }

        if (headers && Object.keys(headers).length > 0) {
            options = {
                ...options,
                headers
            }
        }

        super(beeUrl, options);
        this.wallet = wallet;
        this.keyData = {
            owner: wallet.address,
            signer: wallet.privateKey
        };
        this.postageBatchId = batchId;
        this.api = new Api();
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
    async buyPostageBatch(amount: NumberString, depth: number, options?: PostageBatchOptions): Promise<CreatePostageBatchResponse> {
        const batch = await super.createPostageBatch(amount, depth, options);
        return {
            batchID: batch.toHex(),
            txHash: '' // bee-js v10 doesn't return txHash directly
        };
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
    async createPostageBatchWithTxHash(amount: string, depth: number): Promise<CreatePostageBatchResponse> {
        return this.api.createPostageBatch(amount, depth);
    }

    async fetchPostageBatch(): Promise<PostageBatch> {
        const batch = await this.getPostageBatch(this.postageBatchId);
        return batch;
    }

    async upload(file: string): Promise<UploadResult> {
        const fileName = path.basename(file);
        const data = fs.readFileSync(file);
        const result = await this.uploadFile(this.postageBatchId, data, fileName);
        console.log('Upload file result:', result);
        return result;
    }

    // usage: writeFeed('file.txt', '/my-topic')
    async writeFeed(file: string, rawTopic: string): Promise<string> {
        if (!this.wallet || !this.signer) {
            throw new Error('Wallet not found');
        }

        const topic = Topic.fromString(rawTopic);
        console.log('Feed topic:', topic.toHex());

        const result: UploadResult = await this.upload(file);

        // Use the Bee class makeFeedWriter method (signer is optional, uses this.signer by default)
        const feedWriter = this.makeFeedWriter(topic);
        await feedWriter.uploadReference(this.postageBatchId, result.reference);
        console.log('Feed update uploaded');

        // Create feed manifest so it can be resolved through /bzz endpoint
        const manifestRef = await this.createFeedManifest(
            this.postageBatchId, 
            topic, 
            new EthAddress(this.wallet.address)
        );
        
        const resultUrl = `/bzz/${manifestRef.toHex()}`
        console.log('Feed manifest URL:', resultUrl)
        return resultUrl;
    }

    // Helper to make a feed reader - delegates to Bee class method
    createFeedReader(topic: string) {
        if (!this.wallet) {
            throw new Error('Wallet not found');
        }
        const topicBytes = Topic.fromString(topic);
        const owner = new EthAddress(this.wallet.address);
        return this.makeFeedReader(topicBytes, owner);
    }
}

export default BeePlus;

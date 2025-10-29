import { Bee, PostageBatch, UploadResult, NumberString, PostageBatchOptions } from "@ethersphere/bee-js";
import { CreatePostageBatchResponse, KeyData } from "./types";
import { HDNodeWallet } from "ethers";
declare class BeePlus extends Bee {
    keyData: KeyData;
    postageBatchId: string;
    manifestReference: string;
    wallet: HDNodeWallet | null;
    private api;
    static create(beeUrl?: string, batchId?: string, headers?: Record<string, string>): BeePlus;
    static initWallet(): HDNodeWallet;
    constructor(beeUrl: string, batchId: string, headers?: Record<string, string>);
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
    buyPostageBatch(amount: NumberString, depth: number, options?: PostageBatchOptions): Promise<CreatePostageBatchResponse>;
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
    createPostageBatchWithTxHash(amount: string, depth: number): Promise<CreatePostageBatchResponse>;
    fetchPostageBatch(): Promise<PostageBatch>;
    upload(file: string): Promise<UploadResult>;
    writeFeed(file: string, rawTopic: string): Promise<string>;
    createFeedReader(topic: string): import("@ethersphere/bee-js").FeedReader;
}
export default BeePlus;

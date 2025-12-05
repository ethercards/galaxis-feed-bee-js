import { UploadResult, Utils, Topic, EthAddress, NumberString, Reference } from "@ethersphere/bee-js";
import BeePlus from "./bee-plus";
import { CreatePostageBatchResponse, ManifestReference } from "./types";

// Import FeedReferenceResult type
import type { FeedReferenceResult } from '@ethersphere/bee-js/dist/types/modules/feed';

export { UploadResult } from '@ethersphere/bee-js';
export { BeePlus };

const green = '\x1b[32m%s\x1b[0m';
const orange = '\x1b[33m%s\x1b[0m';

/**
 * Buys a postage batch with the specified amount and depth.
 *
 * @param amount - The amount of BZZ tokens to be used for the postage batch.
 * @param depth - The depth of the postage batch.
 * @returns A promise that resolves to a CreatePostageBatchResponse object containing details of the created postage batch.
 */
export async function buy(amount: string, depth: string): Promise<CreatePostageBatchResponse> {
    console.log('buy postage batch with', amount, depth);
    const beePlus = BeePlus.create();
    const result = await beePlus.buyPostageBatch(amount as NumberString, parseInt(depth));
    console.log(green, 'Postage batch created:', result);
    return result;
}

/**
 * Feeds a file to a feed with the specified topic.
 *
 * @param file - The path to the file to be fed.
 * @param topic - The topic of the feed.
 * @returns A promise that resolves to the reference of the feed.
 */
export async function feed(file: string, topic: string): Promise<string> {
    console.log('feed', file, topic);
    const beePlus = BeePlus.create();
    return beePlus.writeFeed(file, topic);
}

/**
 * Feeds an file to a feed with the specified topic, using the specified headers.
 *
 * @param file - The path to the file to be fed.
 * @param topic - The topic of the feed.
 * @returns A promise that resolves to the reference of the feed.
 */
export async function feedFile(file: string, topic: string, headers: Record<string, string>): Promise<string> {
    console.log('feed image', file, topic);
    const beePlus = BeePlus.create(undefined, undefined, headers);
    return beePlus.writeFeed(file, topic);
}

/**
 * Reads a feed with the specified topic.
 *
 * @param rawTopic - The topic of the feed.
 * @returns A promise that resolves to a FeedReferenceResult object containing details of the feed.
 */
export async function readFeed(rawTopic: string): Promise<FeedReferenceResult> {
    console.log('reading feed', rawTopic);

    const beePlus = BeePlus.create();

    if (!beePlus?.wallet?.address) {
        console.log("Wallet not found");
        throw new Error('Wallet not found');
    }

    const reader = beePlus.createFeedReader(rawTopic);
    const latestReference = await reader.downloadReference();

    return latestReference;
}

/**
 * Gets the manifest reference of a feed with the specified topic.
 * Creates a feed manifest that allows the feed to be resolved through /bzz endpoint.
 *
 * @param rawTopic - The topic of the feed.
 * @returns A promise that resolves to a ManifestReference object containing the feed manifest reference.
 */
export async function getManifestReference(rawTopic: string): Promise<ManifestReference> {
    console.log('creating feed manifest for topic', rawTopic);

    const beePlus = BeePlus.create();

    if (!beePlus?.wallet?.address) {
        console.log("Wallet not found");
        throw new Error('Wallet not found');
    }

    const topic = Topic.fromString(rawTopic);
    const owner = new EthAddress(beePlus.wallet.address);
    
    // Create feed manifest so it can be resolved through /bzz endpoint
    const manifestRef = await beePlus.createFeedManifest(beePlus.postageBatchId, topic, owner);
    
    return {
        reference: manifestRef.toHex()
    };
}

/**
 * Uploads a file to the Bee network.
 *
 * @param file - The path to the file to be uploaded.
 * @returns A promise that resolves to an UploadResult object containing the reference of the uploaded file.
 */
export async function uploadFile(file: string): Promise<UploadResult> {
    console.log('uploading file', file);
    const beePlus = BeePlus.create();
    const result = await beePlus.upload(file);
    return result;
}

/**
 * Uploads a single file to the Bee network.
 *
 * @param file - The file to be uploaded
 * @returns A promise that resolves to an UploadResult object containing the reference of the uploaded file.
 */
export async function uploadSingleFile(file: File): Promise<UploadResult> {
    console.log('uploading single file', file);
    const beePlus = BeePlus.create();
    const result = await beePlus.uploadFile(beePlus.postageBatchId, file);
    return result;
}

/**
 * Upload collection of files to a Bee node
 *
 * @param files - list of files to be uploaded
 * @returns A promise that resolves to an UploadResult object containing the reference of the uploaded files.
 */
export async function uploadFiles(
    files: File[] | FileList
): Promise<UploadResult> {
    console.log("uploading files", files);
    const beePlus = BeePlus.create();
    const result = await beePlus.uploadFiles(beePlus.postageBatchId, files);
    return result;
}

/**
 * Uploads files from a directory to the Bee network.
 *
 * @param path - The path to the directory containing the files to be uploaded.
 * @returns A promise that resolves to an UploadResult object containing the reference of the uploaded files.
 */
export async function uploadFilesFromDirectory(path: string): Promise<UploadResult> {
    console.log('uploading files from directory', path);
    const beePlus = BeePlus.create();
    const result = await beePlus.uploadFilesFromDirectory(beePlus.postageBatchId, path);

    console.log(green, 'Upload files result:', result);
    return result;
}

/**
 * Reads a JSON feed with the specified topic.
 * Note: bee-js v10 removed getJsonFeed, so we download the reference and fetch the JSON manually.
 *
 * @param rawTopic - The topic of the feed.
 * @returns A promise that resolves to the JSON data from the feed.
 */
export async function readJsonFeed(rawTopic: string): Promise<any> {
    console.log('reading json feed', rawTopic);
    const beePlus = BeePlus.create();
    
    const reader = beePlus.createFeedReader(rawTopic);
    const feedUpdate = await reader.downloadReference();
    
    // Download the actual content
    const data = await beePlus.downloadData(feedUpdate.reference);
    // Bytes class has toUint8Array() method
    const textData = new TextDecoder().decode(data.toUint8Array());
    return JSON.parse(textData);
}

/**
 * Sets a JSON feed with the specified topic and data.
 * Note: bee-js v10 removed setJsonFeed, so we upload JSON and write to feed manually.
 *
 * @param rawTopic - The topic of the feed.
 * @param data - The JSON data to set.
 * @returns A promise that resolves to an object containing the result and URL.
 */
export async function setJsonFeed(rawTopic: string, data: any): Promise<any> {
    console.log('setting json feed', rawTopic);
    const beePlus = BeePlus.create();
    
    if (!beePlus?.wallet?.address || !beePlus.signer) {
        console.log("Wallet not found");
        throw new Error('Wallet not found');
    }
    
    // Upload JSON data
    const jsonString = JSON.stringify(data);
    const uploadResult = await beePlus.uploadData(beePlus.postageBatchId, jsonString);
    
    // Write to feed using Bee class makeFeedWriter method
    const topic = Topic.fromString(rawTopic);
    const owner = new EthAddress(beePlus.wallet.address);
    const feedWriter = beePlus.makeFeedWriter(topic);
    await feedWriter.uploadReference(beePlus.postageBatchId, uploadResult.reference);
    
    // Create feed manifest so it can be resolved through /bzz endpoint
    const manifestRef = await beePlus.createFeedManifest(beePlus.postageBatchId, topic, owner);
    const resultUrl = `/bzz/${manifestRef.toHex()}`;

    return {
        "result": { reference: manifestRef.toHex() },
        "url": resultUrl
    };
}

module.exports = {
    buy,
    feed,
    feedFile,
    getManifestReference,
    uploadFile,
    uploadSingleFile,
    uploadFiles,
    uploadFilesFromDirectory,
    readFeed,
    readJsonFeed,
    setJsonFeed,
    BeePlus,
    Utils
}

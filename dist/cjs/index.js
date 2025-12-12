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
exports.BeePlus = void 0;
exports.buy = buy;
exports.feed = feed;
exports.feedFile = feedFile;
exports.readFeed = readFeed;
exports.getManifestReference = getManifestReference;
exports.uploadFile = uploadFile;
exports.uploadSingleFile = uploadSingleFile;
exports.uploadFiles = uploadFiles;
exports.uploadFilesFromDirectory = uploadFilesFromDirectory;
exports.readJsonFeed = readJsonFeed;
exports.setJsonFeed = setJsonFeed;
const bee_js_1 = require("@ethersphere/bee-js");
const bee_plus_1 = __importDefault(require("./bee-plus"));
exports.BeePlus = bee_plus_1.default;
const green = '\x1b[32m%s\x1b[0m';
const orange = '\x1b[33m%s\x1b[0m';
/**
 * Buys a postage batch with the specified amount and depth.
 *
 * @param amount - The amount of BZZ tokens to be used for the postage batch.
 * @param depth - The depth of the postage batch.
 * @returns A promise that resolves to a CreatePostageBatchResponse object containing details of the created postage batch.
 */
function buy(amount, depth) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('buy postage batch with', amount, depth);
        const beePlus = bee_plus_1.default.create();
        const result = yield beePlus.buyPostageBatch(amount, parseInt(depth));
        console.log(green, 'Postage batch created:', result);
        return result;
    });
}
/**
 * Feeds a file to a feed with the specified topic.
 *
 * @param file - The path to the file to be fed.
 * @param topic - The topic of the feed.
 * @returns A promise that resolves to the reference of the feed.
 */
function feed(file, topic) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('feed', file, topic);
        const beePlus = bee_plus_1.default.create();
        return beePlus.writeFeed(file, topic);
    });
}
/**
 * Feeds an file to a feed with the specified topic, using the specified headers.
 *
 * @param file - The path to the file to be fed.
 * @param topic - The topic of the feed.
 * @returns A promise that resolves to the reference of the feed.
 */
function feedFile(file, topic, headers) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('feed image', file, topic);
        const beePlus = bee_plus_1.default.create(undefined, undefined, headers);
        return beePlus.writeFeed(file, topic);
    });
}
/**
 * Reads a feed with the specified topic.
 *
 * @param rawTopic - The topic of the feed.
 * @returns A promise that resolves to a FeedReferenceResult object containing details of the feed.
 */
function readFeed(rawTopic) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        console.log('reading feed', rawTopic);
        const beePlus = bee_plus_1.default.create();
        if (!((_a = beePlus === null || beePlus === void 0 ? void 0 : beePlus.wallet) === null || _a === void 0 ? void 0 : _a.address)) {
            console.log("Wallet not found");
            throw new Error('Wallet not found');
        }
        const reader = beePlus.createFeedReader(rawTopic);
        const latestReference = yield reader.downloadReference();
        return latestReference;
    });
}
/**
 * Gets the manifest reference of a feed with the specified topic.
 * Creates a feed manifest that allows the feed to be resolved through /bzz endpoint.
 *
 * @param rawTopic - The topic of the feed.
 * @returns A promise that resolves to a ManifestReference object containing the feed manifest reference.
 */
function getManifestReference(rawTopic) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        console.log('creating feed manifest for topic', rawTopic);
        const beePlus = bee_plus_1.default.create();
        if (!((_a = beePlus === null || beePlus === void 0 ? void 0 : beePlus.wallet) === null || _a === void 0 ? void 0 : _a.address)) {
            console.log("Wallet not found");
            throw new Error('Wallet not found');
        }
        const topic = bee_js_1.Topic.fromString(rawTopic);
        const owner = new bee_js_1.EthAddress(beePlus.wallet.address);
        // Create feed manifest so it can be resolved through /bzz endpoint
        const manifestRef = yield beePlus.createFeedManifest(beePlus.postageBatchId, topic, owner);
        return {
            reference: manifestRef.toHex()
        };
    });
}
/**
 * Uploads a file to the Bee network.
 *
 * @param file - The path to the file to be uploaded.
 * @returns A promise that resolves to an UploadResult object containing the reference of the uploaded file.
 */
function uploadFile(file) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('uploading file', file);
        const beePlus = bee_plus_1.default.create();
        const result = yield beePlus.upload(file);
        return result;
    });
}
/**
 * Uploads a single file to the Bee network.
 *
 * @param file - The file to be uploaded
 * @returns A promise that resolves to an UploadResult object containing the reference of the uploaded file.
 */
function uploadSingleFile(file) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('uploading single file', file);
        const beePlus = bee_plus_1.default.create();
        const result = yield beePlus.uploadFile(beePlus.postageBatchId, file);
        return result;
    });
}
/**
 * Upload collection of files to a Bee node
 *
 * @param files - list of files to be uploaded
 * @returns A promise that resolves to an UploadResult object containing the reference of the uploaded files.
 */
function uploadFiles(files) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log("uploading files", files);
        const beePlus = bee_plus_1.default.create();
        const result = yield beePlus.uploadFiles(beePlus.postageBatchId, files);
        return result;
    });
}
/**
 * Uploads files from a directory to the Bee network.
 *
 * @param path - The path to the directory containing the files to be uploaded.
 * @returns A promise that resolves to an UploadResult object containing the reference of the uploaded files.
 */
function uploadFilesFromDirectory(path) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('uploading files from directory', path);
        const beePlus = bee_plus_1.default.create();
        const result = yield beePlus.uploadFilesFromDirectory(beePlus.postageBatchId, path);
        console.log(green, 'Upload files result:', result);
        return result;
    });
}
/**
 * Reads a JSON feed with the specified topic.
 * Note: bee-js v10 removed getJsonFeed, so we download the reference and fetch the JSON manually.
 *
 * @param rawTopic - The topic of the feed.
 * @returns A promise that resolves to the JSON data from the feed.
 */
function readJsonFeed(rawTopic) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('reading json feed', rawTopic);
        const beePlus = bee_plus_1.default.create();
        const reader = beePlus.createFeedReader(rawTopic);
        const feedUpdate = yield reader.downloadReference();
        // Download the actual content
        const data = yield beePlus.downloadData(feedUpdate.reference);
        // Bytes class has toUint8Array() method
        const textData = new TextDecoder().decode(data.toUint8Array());
        return JSON.parse(textData);
    });
}
/**
 * Sets a JSON feed with the specified topic and data.
 * Note: bee-js v10 removed setJsonFeed, so we upload JSON and write to feed manually.
 *
 * @param rawTopic - The topic of the feed.
 * @param data - The JSON data to set.
 * @returns A promise that resolves to an object containing the result and URL.
 */
function setJsonFeed(rawTopic, data) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        console.log('setting json feed', rawTopic);
        const beePlus = bee_plus_1.default.create();
        if (!((_a = beePlus === null || beePlus === void 0 ? void 0 : beePlus.wallet) === null || _a === void 0 ? void 0 : _a.address) || !beePlus.signer) {
            console.log("Wallet not found");
            throw new Error('Wallet not found');
        }
        // Upload JSON data
        const jsonString = JSON.stringify(data);
        const uploadResult = yield beePlus.uploadData(beePlus.postageBatchId, jsonString);
        // Write to feed using Bee class makeFeedWriter method
        const topic = bee_js_1.Topic.fromString(rawTopic);
        const owner = new bee_js_1.EthAddress(beePlus.wallet.address);
        const feedWriter = beePlus.makeFeedWriter(topic);
        yield feedWriter.uploadReference(beePlus.postageBatchId, uploadResult.reference);
        // Create feed manifest so it can be resolved through /bzz endpoint
        const manifestRef = yield beePlus.createFeedManifest(beePlus.postageBatchId, topic, owner);
        const resultUrl = `/bzz/${manifestRef.toHex()}`;
        return {
            "result": { reference: manifestRef.toHex() },
            "url": resultUrl
        };
    });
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
    BeePlus: bee_plus_1.default,
    Utils: bee_js_1.Utils
};

# bee-js v10.1.1 Upgrade Notes

## Summary

Successfully upgraded `galaxis-feed-bee-js` package from bee-js v9.x to v10.1.1. This was a major version upgrade with significant breaking API changes.

## Breaking Changes Fixed

### 1. Removed Types
- ❌ `AnyJson` - Removed, use `any` or specific types
- ❌ `UploadResultWithCid` → ✅ `UploadResult` (no longer includes CID)
- ❌ `FeedManifestResult` → ✅ `FeedReferenceResult` (from modules/feed)
- ❌ `FetchFeedUpdateResponse` → ✅ `FeedReferenceResult`
- ❌ `UploadRedundancyOptions` - Removed entirely

### 2. Feed API Complete Overhaul

**Before (bee-js v9):**
```typescript
// Methods on Bee class
const topic = bee.makeFeedTopic(topicString);
const reader = bee.makeFeedReader('sequence', topic, owner);
const writer = bee.makeFeedWriter('sequence', topic);
const manifest = await bee.createFeedManifest(batchId, 'sequence', topic, owner);
const jsonData = await bee.getJsonFeed(topic);
await bee.setJsonFeed(batchId, topic, data);
```

**After (bee-js v10):**
```typescript
// Standalone functions in feed module
import { makeFeedReader, makeFeedWriter } from '@ethersphere/bee-js/dist/cjs/feed';

const topic = Topic.fromString(topicString);
const owner = new EthAddress(ownerAddress);
const signer = new PrivateKey(privateKey);
const requestOptions = { baseURL: bee.url };

const reader = makeFeedReader(requestOptions, topic, owner);
const writer = makeFeedWriter(requestOptions, topic, signer);

// Feed manifests removed - use feed reference directly
// getJsonFeed/setJsonFeed removed - manually download/upload + parse JSON
```

### 3. Topic Creation
- ❌ `bee.makeFeedTopic(string)` → ✅ `Topic.fromString(string)`

### 4. Feed Reader/Writer Methods
- Old: `reader.download()` → Deprecated
- ✅ New: `reader.downloadReference()` returns `FeedReferenceResult`
- ✅ New: `reader.downloadPayload()` returns `FeedPayloadResult`

### 5. Postage Batch Creation
**Before:**
```typescript
createPostageBatch(amount: string, depth: string): Promise<string>
```

**After:**
```typescript
createPostageBatch(
  amount: NumberString, 
  depth: number, 
  options?: PostageBatchOptions
): Promise<BatchId>
```

### 6. Feed Functions Import Path

Feed functions are NOT re-exported from main bee-js index. Must import from compiled module:

```typescript
// ❌ Does not work:
import { makeFeedWriter } from "@ethersphere/bee-js";

// ✅ Correct way:
const feedModule = require('@ethersphere/bee-js/dist/cjs/feed');
const makeFeedWriter = feedModule.makeFeedWriter;

// ✅ For types only:
import type { FeedReferenceResult } from '@ethersphere/bee-js/dist/types/modules/feed';
```

## Files Modified

### 1. `src/bee-plus.ts`
**Changes:**
- Added `feedSigner: PrivateKey` property for feed operations
- Updated imports: `UploadResult`, `Topic`, `PrivateKey`, `NumberString`, etc.
- Renamed `createPostageBatch()` → `buyPostageBatch()` to avoid signature conflict
- Updated `writeFeed()` to use new Feed API:
  - `Topic.fromString()` for topic creation
  - `makeFeedWriter()` standalone function
  - Pass `BeeRequestOptions` to feed functions
- Added `createFeedReader()` helper method
- Removed `createFeedManifest` usage (method no longer exists)

### 2. `src/index.ts`
**Changes:**
- Removed all deprecated type imports
- Changed all return types from `UploadResultWithCid` → `UploadResult`
- Updated `buy()`: Changed parameters to `NumberString` and `number`
- Updated `readFeed()`: 
  - Now uses `createFeedReader()` helper
  - Uses `downloadReference()` instead of `download()`
  - Returns `FeedReferenceResult`
- Updated `getManifestReference()`:
  - Uses feed reference directly (no more createFeedManifest)
  - Returns simple `ManifestReference` object
- Updated `readJsonFeed()`:
  - Manually download reference content
  - Use `downloadData()` + parse JSON (no more getJsonFeed)
  - Use `data.toUint8Array()` to convert Bytes to Uint8Array
- Updated `setJsonFeed()`:
  - Manually upload JSON data
  - Use `makeFeedWriter()` to write feed reference
  - Use `beePlus.feedSigner` for feed operations

## New Patterns

### Pattern 1: Creating Feed Reader
```typescript
createFeedReader(topic: string): FeedReader {
    if (!this.wallet) {
        throw new Error('Wallet not found');
    }
    const topicBytes = Topic.fromString(topic);
    const owner = new EthAddress(this.wallet.address);
    const requestOptions: BeeRequestOptions = {
        baseURL: this.url
    };
    return makeFeedReader(requestOptions, topicBytes, owner);
}
```

### Pattern 2: Writing to Feed
```typescript
const topic = Topic.fromString(rawTopic);
const requestOptions = { baseURL: this.url };
const feedWriter = makeFeedWriter(requestOptions, topic, this.feedSigner);
const result = await feedWriter.uploadReference(postageBatchId, reference);
```

### Pattern 3: Reading from Feed
```typescript
const reader = this.createFeedReader(rawTopic);
const feedUpdate = await reader.downloadReference();
const reference = feedUpdate.reference; // Reference object
```

### Pattern 4: JSON Feed Operations
```typescript
// Read JSON
const feedUpdate = await reader.downloadReference();
const data = await bee.downloadData(feedUpdate.reference);
const json = JSON.parse(new TextDecoder().decode(data.toUint8Array()));

// Write JSON
const uploadResult = await bee.uploadData(batchId, JSON.stringify(data));
const feedWriter = makeFeedWriter(requestOptions, topic, signer);
await feedWriter.uploadReference(batchId, uploadResult.reference);
```

## Type Reference

### Core Bee-js Types Used
- `UploadResult` - Upload result with reference
- `Topic` - Feed topic (32 bytes)
- `Reference` - Swarm reference (32 bytes)
- `EthAddress` - Ethereum address (20 bytes)
- `PrivateKey` - Private key for signing
- `BatchId` - Postage batch identifier
- `NumberString` - String representing a number
- `PostageBatchOptions` - Optional batch creation parameters
- `BeeRequestOptions` - Request configuration for feed operations

### Feed-Specific Types
- `FeedReader` - Interface for reading feeds
- `FeedWriter` - Interface for writing feeds
- `FeedReferenceResult` - Feed update result with reference
- `FeedPayloadResult` - Feed update result with payload
- `FeedUpdateOptions` - Options for feed operations

## Testing Recommendations

1. Test feed write/read operations
2. Test JSON feed operations
3. Verify postage batch creation
4. Test file upload operations
5. Verify feed manifest URLs are correct

## Migration Checklist

- [x] Update package.json to bee-js ^10.1.1
- [x] Fix all type import errors
- [x] Update feed function imports
- [x] Replace makeFeedTopic with Topic.fromString
- [x] Update feed reader/writer creation
- [x] Remove createFeedManifest usage
- [x] Implement manual JSON feed operations
- [x] Fix postage batch creation signature
- [x] Test build successfully
- [ ] Run integration tests (if available)
- [ ] Test with actual Bee node

## Notes

- Feed functions are in separate module and must be imported from `dist/cjs/feed`
- `createFeedManifest()` removed - feed references should be used directly
- All JSON feed operations now manual (getJsonFeed/setJsonFeed removed)
- Bytes class has `toUint8Array()`, `toHex()`, `toUtf8()` conversion methods
- Feed API now requires explicit `BeeRequestOptions` parameter
- `FeedReader.download()` deprecated in favor of `downloadReference()` or `downloadPayload()`

## Build Status

✅ Build successful - no compilation errors
✅ All deprecated APIs replaced
✅ TypeScript compilation passes
✅ Package ready for use

## Next Steps

1. Update galaxis-community-server to use the upgraded package
2. Test feed operations with actual Bee node
3. Update any dependent services
4. Consider adding unit tests for new feed API patterns

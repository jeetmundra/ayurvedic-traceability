// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/AccessControl.sol";

contract AyurvedicHerbTraceability is AccessControl {
    bytes32 public constant FARMER_ROLE = keccak256("FARMER_ROLE");
    bytes32 public constant PROCESSOR_ROLE = keccak256("PROCESSOR_ROLE");
    bytes32 public constant LAB_ROLE = keccak256("LAB_ROLE");
    bytes32 public constant MANUFACTURER_ROLE = keccak256("MANUFACTURER_ROLE");

    struct CollectionEvent {
        uint256 id;
        address collector;
        string locationData; // Lat/Long or GeoHash
        uint256 timestamp;
        string species;
        uint256 quantity; // in kg
        string ipfsHash; // Link to photo/metadata
    }

    struct ProcessingStep {
        uint256 batchId;
        address processor;
        string processType; // Drying, Grinding, etc.
        uint256 timestamp;
        string ipfsHash; // Process details
    }

    struct QualityTest {
        uint256 batchId;
        address lab;
        string testType; // Moisture, Pesticide, DNA
        bool passed;
        string resultData; // JSON or IPFS hash
        uint256 timestamp;
    }

    struct Batch {
        uint256 id;
        uint256[] parentCollectionIds; // Can be merged from multiple collections
        string currentStatus;
        address currentHandler;
        bool isFinalized;
    }

    uint256 public nextCollectionId;
    uint256 public nextBatchId;

    mapping(uint256 => CollectionEvent) public collections;
    mapping(uint256 => Batch) public batches;
    mapping(uint256 => ProcessingStep[]) public batchProcessingHistory;
    mapping(uint256 => QualityTest[]) public batchQualityTests;

    event CollectionRecorded(uint256 indexed id, address indexed collector, string species);
    event BatchCreated(uint256 indexed batchId, address indexed creator);
    event Processed(uint256 indexed batchId, string processType, address indexed processor);
    event QualityTested(uint256 indexed batchId, string testType, bool passed, address indexed lab);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    function recordCollection(
        string memory _locationData,
        string memory _species,
        uint256 _quantity,
        string memory _ipfsHash
    ) external onlyRole(FARMER_ROLE) returns (uint256) {
        uint256 id = nextCollectionId++;
        collections[id] = CollectionEvent({
            id: id,
            collector: msg.sender,
            locationData: _locationData,
            timestamp: block.timestamp,
            species: _species,
            quantity: _quantity,
            ipfsHash: _ipfsHash
        });

        emit CollectionRecorded(id, msg.sender, _species);
        return id;
    }

    // Creating initial batch from one or more collections
    function createBatch(uint256[] memory _collectionIds) external onlyRole(PROCESSOR_ROLE) returns (uint256) {
        uint256 id = nextBatchId++;
        
        // Verify collections exist? (Optional but good)
        for(uint i=0; i<_collectionIds.length; i++) {
            require(collections[_collectionIds[i]].timestamp != 0, "Invalid collection ID");
        }

        Batch storage newBatch = batches[id];
        newBatch.id = id;
        newBatch.parentCollectionIds = _collectionIds;
        newBatch.currentStatus = "Created";
        newBatch.currentHandler = msg.sender;
        newBatch.isFinalized = false;

        emit BatchCreated(id, msg.sender);
        return id;
    }

    function addProcessingStep(
        uint256 _batchId,
        string memory _processType,
        string memory _ipfsHash
    ) external onlyRole(PROCESSOR_ROLE) {
        require(batches[_batchId].id == _batchId, "Batch does not exist"); // Simple check
        
        batchProcessingHistory[_batchId].push(ProcessingStep({
            batchId: _batchId,
            processor: msg.sender,
            processType: _processType,
            timestamp: block.timestamp,
            ipfsHash: _ipfsHash
        }));

        batches[_batchId].currentHandler = msg.sender;
        batches[_batchId].currentStatus = _processType;

        emit Processed(_batchId, _processType, msg.sender);
    }

    function addQualityTest(
        uint256 _batchId,
        string memory _testType,
        bool _passed,
        string memory _resultData
    ) external onlyRole(LAB_ROLE) {
        require(batches[_batchId].id == _batchId, "Batch does not exist");

        batchQualityTests[_batchId].push(QualityTest({
            batchId: _batchId,
            lab: msg.sender,
            testType: _testType,
            passed: _passed,
            resultData: _resultData, // or IPFS hash
            timestamp: block.timestamp
        }));

        emit QualityTested(_batchId, _testType, _passed, msg.sender);
    }
    
    function finalizeBatch(uint256 _batchId) external onlyRole(MANUFACTURER_ROLE) {
        require(batches[_batchId].id == _batchId, "Batch does not exist");
        batches[_batchId].isFinalized = true;
        batches[_batchId].currentStatus = "Finalized";
    }

    // View functions for frontend
    function getBatchDetails(uint256 _batchId) external view returns (Batch memory) {
        return batches[_batchId];
    }

    function getProcessingHistory(uint256 _batchId) external view returns (ProcessingStep[] memory) {
        return batchProcessingHistory[_batchId];
    }

    function getQualityTests(uint256 _batchId) external view returns (QualityTest[] memory) {
        return batchQualityTests[_batchId];
    }
}

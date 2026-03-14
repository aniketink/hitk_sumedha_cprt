// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title CopyrightVerifier
 * @notice Registers file hashes with AI-generated originality scores on-chain.
 *         Supports certification, querying, and certificate issuance.
 */
contract CopyrightVerifier {

    /* ──────────── Types ──────────── */

    struct Record {
        bytes32 fileHash;
        address owner;
        uint256 timestamp;
        string  title;
        string  description;
        uint8   originalityScore;   // 0-100 from AI
        string  aiVerdict;          // "ORIGINAL" | "DERIVATIVE" | "SUSPICIOUS"
        uint256 certCount;
        bool    certified;
    }

    struct Certificate {
        bytes32 fileHash;
        address owner;
        uint256 registeredAt;
        string  title;
        uint8   originalityScore;
        string  aiVerdict;
        bool    certified;
        uint256 certCount;
    }

    /* ──────────── State ──────────── */

    uint8   public constant CERT_THRESHOLD = 70;
    address public immutable owner;
    uint256 public totalRegistrations;

    mapping(bytes32 => Record) private records;
    mapping(address => bytes32[]) private userHashes;

    /* ──────────── Events ──────────── */

    event HashRegistered(
        bytes32 indexed fileHash,
        address indexed registrant,
        string  title,
        uint8   originalityScore,
        string  aiVerdict
    );

    event HashCertified(bytes32 indexed fileHash, address indexed certifier);
    event AIScoreRecorded(bytes32 indexed fileHash, uint8 score, string verdict);

    /* ──────────── Errors ──────────── */

    error HashAlreadyRegistered(bytes32 fileHash);
    error HashNotFound(bytes32 fileHash);
    error ScoreBelowThreshold(uint8 score, uint8 threshold);

    /* ──────────── Constructor ──────────── */

    constructor() {
        owner = msg.sender;
    }

    /* ──────────── Write ──────────── */

    /**
     * @notice Register a file hash with metadata and AI analysis result.
     * @param _fileHash      SHA-256 hash of the file (as bytes32).
     * @param _title         Human-readable title.
     * @param _description   Description or AI reasoning.
     * @param _originalityScore  AI originality score 0-100.
     * @param _aiVerdict     "ORIGINAL", "DERIVATIVE", or "SUSPICIOUS".
     */
    function registerHash(
        bytes32 _fileHash,
        string  calldata _title,
        string  calldata _description,
        uint8   _originalityScore,
        string  calldata _aiVerdict
    ) external {
        if (records[_fileHash].timestamp != 0) {
            revert HashAlreadyRegistered(_fileHash);
        }

        records[_fileHash] = Record({
            fileHash:         _fileHash,
            owner:            msg.sender,
            timestamp:        block.timestamp,
            title:            _title,
            description:      _description,
            originalityScore: _originalityScore,
            aiVerdict:        _aiVerdict,
            certCount:        0,
            certified:        _originalityScore >= CERT_THRESHOLD
        });

        userHashes[msg.sender].push(_fileHash);
        totalRegistrations++;

        emit HashRegistered(_fileHash, msg.sender, _title, _originalityScore, _aiVerdict);
        emit AIScoreRecorded(_fileHash, _originalityScore, _aiVerdict);

        if (_originalityScore >= CERT_THRESHOLD) {
            emit HashCertified(_fileHash, msg.sender);
        }
    }

    /**
     * @notice Certify a previously registered hash (score must meet threshold).
     */
    function certifyHash(bytes32 _fileHash) external {
        Record storage r = records[_fileHash];
        if (r.timestamp == 0) revert HashNotFound(_fileHash);
        if (r.originalityScore < CERT_THRESHOLD) {
            revert ScoreBelowThreshold(r.originalityScore, CERT_THRESHOLD);
        }

        r.certified = true;
        r.certCount++;

        emit HashCertified(_fileHash, msg.sender);
    }

    /* ──────────── Read ──────────── */

    function hashExists(bytes32 _fileHash) external view returns (bool) {
        return records[_fileHash].timestamp != 0;
    }

    function getRecord(bytes32 _fileHash) external view returns (Record memory) {
        if (records[_fileHash].timestamp == 0) revert HashNotFound(_fileHash);
        return records[_fileHash];
    }

    function getCertificate(bytes32 _fileHash) external view returns (Certificate memory) {
        Record storage r = records[_fileHash];
        if (r.timestamp == 0) revert HashNotFound(_fileHash);

        return Certificate({
            fileHash:         r.fileHash,
            owner:            r.owner,
            registeredAt:     r.timestamp,
            title:            r.title,
            originalityScore: r.originalityScore,
            aiVerdict:        r.aiVerdict,
            certified:        r.certified,
            certCount:        r.certCount
        });
    }

    function getContractInfo()
        external
        view
        returns (uint8 certThreshold, address contractOwner, uint256 total)
    {
        return (CERT_THRESHOLD, owner, totalRegistrations);
    }

    function getUserHashes(address _user) external view returns (bytes32[] memory) {
        return userHashes[_user];
    }
}

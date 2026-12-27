class_name Blockchain
extends RefCounted
## Клиентский блокчейн: порт shared/Genesis.js + BlockValidator.
## Хэш блока: sha256_hex("index:prevHash:timestamp:JSON(data):nonce"),
## сложность — префикс "00". Порядок ключей в data важен для хэша:
## собирать payload в том же порядке, что TxSigner в веб-версии
## (type, anonId, ...), — JSON.stringify в GDScript порядок вставки сохраняет.

const GENESIS_TIMESTAMP := "2026-01-01T00:00:00.000Z"
const DIFFICULTY_PREFIX := "00"


var chain: Array = []


func _init() -> void:
	chain = [genesis_block()]


static func genesis_block(prev_hash: String = "") -> Dictionary:
	if prev_hash == "":
		prev_hash = "0".repeat(64)
	return {
		"index": 0,
		"timestamp": GENESIS_TIMESTAMP,
		"prevHash": prev_hash,
		"nonce": 0,
		"data": {"type": "GENESIS", "protocol": "VAULT-OVERFLOW-v1"},
	}


static func compute_hash(block: Dictionary) -> String:
	var payload := "%d:%s:%s:%s:%d" % [
		int(block.get("index", 0)),
		String(block.get("prevHash", "")),
		String(block.get("timestamp", "")),
		JSON.stringify(block.get("data", {})),
		int(block.get("nonce", 0)),
	]
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(payload.to_utf8_buffer())
	return ctx.finish().hex_encode()


static func is_valid_block(block: Dictionary, prev_block: Dictionary) -> bool:
	if block.is_empty() or prev_block.is_empty():
		return false
	if int(block.get("index", -1)) != int(prev_block.get("index", 0)) + 1:
		return false
	if String(block.get("prevHash", "")) != String(prev_block.get("hash", "")):
		return false
	var h := String(block.get("hash", ""))
	if not h.begins_with(DIFFICULTY_PREFIX):
		return false
	return h == compute_hash(block)


func tip() -> Dictionary:
	return chain[chain.size() - 1]


## Майнинг как в веб-клиенте: nonce перебирается на клиенте, сервер
## только проверяет блок и рассылает S2C_BLOCK_MINED.
func mine(data: Dictionary, timestamp: String) -> Dictionary:
	var prev := tip()
	var prev_hash := String(prev.get("hash", compute_hash(prev)))
	var block := {
		"index": int(prev.get("index", 0)) + 1,
		"timestamp": timestamp,
		"prevHash": prev_hash,
		"nonce": 0,
		"data": data,
	}
	while true:
		var h := compute_hash(block)
		if h.begins_with(DIFFICULTY_PREFIX):
			block["hash"] = h
			return block
		block["nonce"] = int(block["nonce"]) + 1
	return block


func append(data: Dictionary, timestamp: String) -> Dictionary:
	var block := mine(data, timestamp)
	chain.append(block)
	return block

import test from "node:test";
import assert from "node:assert/strict";
import {inviteRoomCode, roomInviteLink, copyInviteLink} from "../public/room-invite.js";

const origin = "https://example.com";

test("invite links preserve case and keep the room code in the fragment", () => {
  const link = roomInviteLink(origin, "AbC_123-x");
  assert.equal(link, origin + "/#room=AbC_123-x");
  assert.equal(new URL(link).search, "");
  assert.equal(inviteRoomCode(link), "AbC_123-x");
  assert.equal(roomInviteLink("http://localhost:3000", "abc"), "http://localhost:3000/#room=abc");
});

test("prefill accepts encoded valid codes and query-format invites", () => {
  for (const suffix of ["#room=%41bc%5F123", "?room=%41bc%5F123", "?fbclid=test#room=Abc_123", "#room=%20Abc_123%20"]) {
    assert.equal(inviteRoomCode(origin + "/" + suffix), "Abc_123");
  }
  assert.equal(inviteRoomCode(origin + "/#room=" + "a".repeat(24)), "a".repeat(24));
});

test("missing, invalid, oversized and ambiguous codes do not prefill", () => {
  assert.equal(inviteRoomCode("not a URL"), "");
  for (const suffix of ["", "#room=", "?room=ab", "#room=" + "a".repeat(25), "#room=%3Cscript%3E", "#room=%ZZ", "#room=a+b", "#room=abc%00", "#room=abc&room=def", "?room=abc#room=def", "?room=abc&room=abc"]) {
    assert.equal(inviteRoomCode(origin + "/" + suffix), "", suffix);
  }
  for (const code of [null, 123, "ab", "a".repeat(25), "abc&x=1", "abc\n"]) {
    assert.throws(() => roomInviteLink(origin, code), /Invalid room code/);
  }
});

test("clipboard success copies exactly the invite link", async () => {
  const link = roomInviteLink(origin, "abc");
  let copied;
  assert.equal(await copyInviteLink(link, {writeText: async value => {copied = value;}}, () => assert.fail("unexpected fallback")), true);
  assert.equal(copied, link);
});

test("missing or blocked clipboard offers the exact link for manual copying", async () => {
  const link = roomInviteLink(origin, "abc");
  for (const clipboard of [undefined, {writeText: async () => {throw new Error("denied");}}]) {
    let offered;
    assert.equal(await copyInviteLink(link, clipboard, value => {offered = value;}), false);
    assert.equal(offered, link);
  }
});

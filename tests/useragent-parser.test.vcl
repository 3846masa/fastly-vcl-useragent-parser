// @suite: Chrome on macOS
sub test_chrome {
  set req.http.User-Agent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
  declare local var.ua STRING = get_parsed_useragent();
  declare local var.os STRING = get_useragent_os();
  assert.equal(subfield(var.ua, "family"), "Chrome");
  assert.equal(subfield(var.os, "family"), "Mac OS X");
}

// @suite: Safari on iPhone
sub test_iphone {
  set req.http.User-Agent = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1";
  declare local var.ua STRING = get_parsed_useragent();
  declare local var.os STRING = get_useragent_os();
  declare local var.device STRING = get_useragent_device();
  assert.equal(subfield(var.ua, "family"), "Mobile Safari");
  assert.equal(subfield(var.os, "family"), "iOS");
  assert.equal(subfield(var.device, "family"), "iPhone");
}

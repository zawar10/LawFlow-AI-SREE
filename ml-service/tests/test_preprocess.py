from app.preprocess import normalise


def test_masks_personal_details():
    text = "Call me on 0300-1234567 or ali@example.com, CNIC 35202-1234567-1, see https://fb.com/x"
    out = normalise(text)
    assert "0300" not in out and "example.com" not in out and "35202" not in out and "fb.com" not in out
    assert "phone" in out and "email" in out and "cnic" in out and "link" in out


def test_lowercases_and_collapses_spaces():
    assert normalise("  My   LANDLORD\n kept the deposit ") == "my landlord kept the deposit"

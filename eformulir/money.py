from num2words import num2words


def money_in_words(amount, main_currency=None, fraction_currency=None):
    try:
        amount = float(amount)

        angka = int(amount)
        sen = round((amount - angka) * 100)

        hasil = num2words(angka, lang="id").title()

        if sen:
            hasil += f" Koma {num2words(sen, lang='id').title()}"

        return f"{hasil} Rupiah"
    except Exception:
        return ""

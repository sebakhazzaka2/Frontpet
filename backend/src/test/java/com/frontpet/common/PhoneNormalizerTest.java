package com.frontpet.common;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PhoneNormalizerTest {

    @ParameterizedTest(name = "{0} -> {1}")
    @CsvSource({
            "'+598 99 123 456', 59899123456",
            "'+598 099 123 456', 59899123456",
            "'+59899123456', 59899123456",
            "'099 123 456', 59899123456",
            "'59899123456', 59899123456",
            "'+55 55 99123-4567', 5555991234567",
            "'+55 055 99123-4567', 5555991234567",
            "'+55 55 3242-1234', 555532421234",
            "'(55) 99123-4567', 5555991234567",
            "'(51) 99999-8888', 5551999998888",
            "'5551999998888', 5551999998888",
            "'(55) 90000-0001', 5555900000001",
    })
    void normalizesValidPhones(String input, String expected) {
        assertThat(PhoneNormalizer.normalize(input)).isEqualTo(expected);
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {
            "12345",
            "99123456",
            "+598 12345",
            "+598 24 123 456",
            "+55 12345",
            "+54 9 11 2345 6789",
    })
    void rejectsInvalidPhones(String input) {
        assertThatThrownBy(() -> PhoneNormalizer.normalize(input))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Telefone inválido.");
    }
}

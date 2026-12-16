package com.frontpet.common;

/**
 * Normaliza teléfonos brasileños y uruguayos (Santana do Livramento es frontera
 * con Rivera) a dígitos puros con código de país, para
 * {@code orders.cliente_telefone_norm} y {@code appointments.cliente_telefone_norm}
 * (columnas {@code VARCHAR(20)}). El resultado es también la clave de búsqueda
 * de la anonimización LGPD.
 *
 * <ul>
 *   <li>{@code "(51) 99999-8888"} → {@code "5551999998888"}</li>
 *   <li>{@code "+598 99 123 456"} o {@code "099 123 456"} → {@code "59899123456"}</li>
 * </ul>
 *
 * <p>El formato (paréntesis, guiones, espacios) no importa. Con {@code +} solo se
 * aceptan {@code 55} y {@code 598}. Sin {@code +}, se reconoce como uruguayo un
 * celular con 0 nacional ({@code 09XXXXXXX}) o con código de país
 * ({@code 5989XXXXXXX}; el DDD 59 no existe en Brasil); el resto se trata como
 * brasileño y se prefija {@code 55} si todavía no lo tiene.
 */
public final class PhoneNormalizer {

    private static final String BR_CODE = "55";
    private static final String UY_CODE = "598";
    private static final int MAX_LENGTH = 20;

    private PhoneNormalizer() {
        // clase de utilidad, no se instancia
    }

    /**
     * @throws IllegalArgumentException si el input no es reconocible como un
     *                                  teléfono brasileño o un celular uruguayo
     */
    public static String normalize(String input) {
        if (input == null) {
            throw invalid();
        }
        String digits = input.replaceAll("[^0-9]", "");

        if (input.trim().startsWith("+")) {
            if (digits.startsWith(UY_CODE)) {
                String national = stripTrunkZero(digits.substring(UY_CODE.length()));
                if (national.matches("9\\d{7}")) {
                    return UY_CODE + national;
                }
            } else if (digits.startsWith(BR_CODE)) {
                String national = stripTrunkZero(digits.substring(BR_CODE.length()));
                if (national.length() == 10 || national.length() == 11) {
                    return BR_CODE + national;
                }
            }
            throw invalid();
        }

        if (digits.matches("09\\d{7}")) {
            return UY_CODE + digits.substring(1);
        }
        if (digits.matches("5989\\d{7}")) {
            return digits;
        }

        // Já vem com DDI: 12-13 dígitos (55 + DDD + 8/9 dígitos do número).
        String normalized = (digits.startsWith(BR_CODE) && digits.length() >= 12)
                ? digits
                : BR_CODE + digits;

        // Sem DDI: 10-11 dígitos (DDD + 8/9 dígitos). Com o prefixo 55 já
        // aplicado acima, o total esperado é 12-13.
        if (normalized.length() < 12 || normalized.length() > MAX_LENGTH) {
            throw invalid();
        }
        return normalized;
    }

    private static String stripTrunkZero(String national) {
        return national.startsWith("0") ? national.substring(1) : national;
    }

    private static IllegalArgumentException invalid() {
        return new IllegalArgumentException("Telefone inválido.");
    }
}

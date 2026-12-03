package com.sena.sistema_aprendices.validation;

import com.sena.sistema_aprendices.exception.ReglaNegocioException;
import com.sena.sistema_aprendices.model.TipoDocumento;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.ZoneId;

import static org.junit.jupiter.api.Assertions.*;

class ValidacionesTest {

    private static void ok(Runnable r) {
        assertDoesNotThrow(r::run);
    }

    private static void falla(Runnable r) {
        assertThrows(ReglaNegocioException.class, r::run);
    }

    private static void persona(TipoDocumento t, String doc) {
        Validaciones.persona(t, doc, "Ana", "Gómez", "3001234567");
    }

    @Test
    void documentosDeEjemploSonValidos() {
        String[][] casos = {
                {"RC", "1234567"}, {"TI", "1023456789"}, {"CC", "1045678901"}, {"CE", "1234567"},
                {"PA", "AB123456"}, {"PPT", "12345678"}, {"PEP", "123456789012345"},
                {"CD", "AB123456"}, {"SC", "12345678"}, {"OTRO", "ABC123"}};
        for (String[] c : casos) ok(() -> persona(TipoDocumento.valueOf(c[0]), c[1]));
    }

    @Test
    void tiposNumericosRechazanLetrasYSimbolos() {
        for (TipoDocumento t : new TipoDocumento[]{TipoDocumento.RC, TipoDocumento.TI, TipoDocumento.CC,
                TipoDocumento.CE, TipoDocumento.PPT, TipoDocumento.PEP, TipoDocumento.SC}) {
            falla(() -> persona(t, "12AB56"));
            falla(() -> persona(t, "123-456"));
            falla(() -> persona(t, "123 456"));
        }
    }

    @Test
    void pasaporteYCarneDiplomaticoAceptanAlfanumerico() {
        ok(() -> persona(TipoDocumento.PA, "AB123456"));
        ok(() -> persona(TipoDocumento.CD, "12345678"));
        falla(() -> persona(TipoDocumento.PA, "AB-1234"));
        falla(() -> persona(TipoDocumento.CD, "AB 1234"));
    }

    @Test
    void documentoTipoYLongitud() {
        falla(() -> persona(null, "123456"));
        falla(() -> persona(TipoDocumento.CC, ""));
        falla(() -> persona(TipoDocumento.CC, "1".repeat(21)));
        ok(() -> persona(TipoDocumento.CC, "1".repeat(20)));
    }

    @Test
    void nombresSoloLetras() {
        for (String v : new String[]{"Ana", "José Luis", "Muñoz", "María Fernanda", "Ángel"})
            ok(() -> Validaciones.persona(TipoDocumento.CC, "123", v, "Pérez", null));
        for (String v : new String[]{"Ana1", "Ana_", "J0se", "Ana  Lopez", "Ana-Lopez", "", "   ", "Ana@"})
            falla(() -> Validaciones.persona(TipoDocumento.CC, "123", v, "Pérez", null));
    }

    @Test
    void nombresLargosNoCuelganElValidador() {
        String largo = "a".repeat(5000) + "1";
        assertTimeoutPreemptively(java.time.Duration.ofSeconds(2),
                () -> assertThrows(ReglaNegocioException.class,
                        () -> Validaciones.persona(TipoDocumento.CC, "123", largo, "Pérez", null)));
    }

    @Test
    void telefonoSoloNumeros() {
        for (String v : new String[]{null, "", "3001234567", "6054567"})
            ok(() -> Validaciones.persona(TipoDocumento.CC, "123", "Ana", "Gómez", v));
        for (String v : new String[]{"abc1234567", "300-123-4567", "300 123 4567", "+573001234567", "1".repeat(21)})
            falla(() -> Validaciones.persona(TipoDocumento.CC, "123", "Ana", "Gómez", v));
    }

    @Test
    void fechasFueraDeRango() {
        falla(() -> Validaciones.rango(LocalDate.of(1, 1, 1), LocalDate.of(1, 1, 1)));
        ok(() -> Validaciones.rango(LocalDate.of(2025, 1, 15), LocalDate.of(2027, 6, 30)));
        falla(() -> Validaciones.rango(LocalDate.of(2026, 6, 30), LocalDate.of(2025, 1, 15)));
        falla(() -> Validaciones.fecha(null, "La fecha"));
    }

    @Test
    void edadAprendiz14a89() {
        LocalDate hoy = LocalDate.now(ZoneId.of("America/Bogota"));
        ok(() -> Validaciones.nacimiento(hoy.minusYears(14), 14, "aprendiz"));
        falla(() -> Validaciones.nacimiento(hoy.minusYears(14).plusDays(1), 14, "aprendiz"));
        ok(() -> Validaciones.nacimiento(hoy.minusYears(89), 14, "aprendiz"));
        falla(() -> Validaciones.nacimiento(hoy.minusYears(90), 14, "aprendiz"));
        falla(() -> Validaciones.nacimiento(hoy.plusDays(1), 14, "aprendiz"));
        falla(() -> Validaciones.nacimiento(LocalDate.of(1, 1, 1), 14, "aprendiz"));
        falla(() -> Validaciones.nacimiento(null, 14, "aprendiz"));
    }

    @Test
    void edadInstructorMinimo18() {
        LocalDate hoy = LocalDate.now(ZoneId.of("America/Bogota"));
        ok(() -> Validaciones.nacimiento(hoy.minusYears(18), 18, "instructor"));
        falla(() -> Validaciones.nacimiento(hoy.minusYears(18).plusDays(1), 18, "instructor"));
        falla(() -> Validaciones.nacimiento(hoy.minusYears(90), 18, "instructor"));
    }

    @Test
    void fichaYCodigoSoloNumeros() {
        ok(() -> Validaciones.ficha("3314800"));
        ok(() -> Validaciones.competencia("220501014", 40));
        falla(() -> Validaciones.ficha("33A4800"));
        falla(() -> Validaciones.ficha("abc"));
        falla(() -> Validaciones.competencia("22050A014", 40));
        falla(() -> Validaciones.competencia("", 40));
        ok(() -> Validaciones.competencia("220501014", 15));\n        falla(() -> Validaciones.competencia("220501014", 0));
        falla(() -> Validaciones.competencia("220501014", null));
    }

    @Test
    void programaYNombreCompetencia() {
        ok(() -> Validaciones.programa("Análisis y Desarrollo de Software"));
        falla(() -> Validaciones.programa("ADSO 2"));
        falla(() -> Validaciones.programa(" "));
        ok(() -> Validaciones.nombreCompetencia("Desarrollar software"));
        falla(() -> Validaciones.nombreCompetencia("Java 21"));
    }
}

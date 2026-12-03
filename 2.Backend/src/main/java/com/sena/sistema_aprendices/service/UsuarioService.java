package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.exception.*;
import com.sena.sistema_aprendices.model.Usuario;
import com.sena.sistema_aprendices.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import com.sena.sistema_aprendices.validation.Validaciones;

@Service
@Transactional
public class UsuarioService {

    private final UsuarioRepository repo;

    // Constructor para inyectar las dependencias de Spring.
    public UsuarioService(UsuarioRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public List<Usuario> listar() {
        return repo.findAll();
    }

    @Transactional(readOnly = true)
    public Usuario obtener(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario con id " + id + " no encontrado"));
    }

    public Usuario crear(Usuario u) {
        Validaciones.persona(u.getTipoDocumento(), u.getNumeroDocumento(), u.getNombres(), u.getApellidos(), u.getTelefono());
        if (repo.existsByCorreo(u.getCorreo()))
            throw new DuplicadoException("Ya existe un usuario con el correo " + u.getCorreo());
        if (repo.existsByNumeroDocumento(u.getNumeroDocumento()))
            throw new DuplicadoException("Ya existe un usuario con el documento " + u.getNumeroDocumento());
        u.setId(null);
        return repo.save(u);
    }

    public Usuario actualizar(Long id, Usuario datos) {
        Validaciones.persona(datos.getTipoDocumento(), datos.getNumeroDocumento(), datos.getNombres(), datos.getApellidos(), datos.getTelefono());
        Usuario u = obtener(id);
        if (repo.existsByCorreoAndIdNot(datos.getCorreo(), id))
            throw new DuplicadoException("Ya existe un usuario con el correo " + datos.getCorreo());
        if (repo.existsByNumeroDocumentoAndIdNot(datos.getNumeroDocumento(), id))
            throw new DuplicadoException("Ya existe un usuario con el documento " + datos.getNumeroDocumento());
        u.setNombres(datos.getNombres());
        u.setApellidos(datos.getApellidos());
        u.setCorreo(datos.getCorreo());
        u.setTipoDocumento(datos.getTipoDocumento());
        u.setNumeroDocumento(datos.getNumeroDocumento());
        u.setTelefono(datos.getTelefono());
        u.setEstado(datos.getEstado());
        return repo.save(u);
    }

    public void eliminar(Long id) {
        repo.delete(obtener(id));
    }
}

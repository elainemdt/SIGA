package com.sena.sistema_aprendices.service;

import com.sena.sistema_aprendices.exception.*;
import com.sena.sistema_aprendices.model.Usuario;
import com.sena.sistema_aprendices.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class UsuarioService {

    private final UsuarioRepository repo;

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
        if (repo.existsByEmail(u.getEmail()))
            throw new DuplicadoException("Ya existe un usuario con el correo " + u.getEmail());
        if (repo.existsByNumeroDocumento(u.getNumeroDocumento()))
            throw new DuplicadoException("Ya existe un usuario con el documento " + u.getNumeroDocumento());
        u.setId(null);
        return repo.save(u);
    }

    public Usuario actualizar(Long id, Usuario datos) {
        Usuario u = obtener(id);
        if (repo.existsByEmailAndIdNot(datos.getEmail(), id))
            throw new DuplicadoException("Ya existe un usuario con el correo " + datos.getEmail());
        if (repo.existsByNumeroDocumentoAndIdNot(datos.getNumeroDocumento(), id))
            throw new DuplicadoException("Ya existe un usuario con el documento " + datos.getNumeroDocumento());
        u.setNombres(datos.getNombres());
        u.setApellidos(datos.getApellidos());
        u.setEmail(datos.getEmail());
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

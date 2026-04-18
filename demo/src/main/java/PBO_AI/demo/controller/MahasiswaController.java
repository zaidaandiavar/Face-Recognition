package PBO_AI.demo.controller;

import PBO_AI.demo.model.Mahasiswa;
import PBO_AI.demo.repository.MahasiswaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/faces")
@CrossOrigin(origins = "*")
public class MahasiswaController {

    @Autowired
    private MahasiswaRepository repository;

    @PostMapping("/register")
    public Mahasiswa registerFace(@RequestBody Mahasiswa mahasiswa) {
        return repository.save(mahasiswa);
    }

    @GetMapping("/all")
    public List<Mahasiswa> getAllFaces() {
        return repository.findAll();
    }
}
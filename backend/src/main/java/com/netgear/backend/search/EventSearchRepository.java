package com.netgear.backend.search;

import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;

import java.util.List;

public interface EventSearchRepository
        extends ElasticsearchRepository<EventDocument, String> {

    List<EventDocument> findByNameContaining(String name);

    List<EventDocument> findByLocationContaining(String location);
}

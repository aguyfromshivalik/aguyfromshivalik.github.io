module Jekyll
  module HideCustomBibtex
    def hideCustomBibtex(input)
	    keywords = @context.registers[:site].config['filtered_bibtex_keywords']

	    keywords.each do |keyword|
		    input = input.gsub(/^.*\b#{keyword}\b *= *\{.*$\n/, '')
	    end

      # Clean superscripts in author lists
      input = input.gsub(/^.*\bauthor\b *= *\{.*$\n/) { |line| line.gsub(/[*†‡§¶‖&^]/, '') }

      return input
    end

    # Turn the HTML used in titles into LaTeX, so a copied BibTeX entry compiles.
    def bibtexMarkup(input)
      input
        .gsub(%r{<sup>(.*?)</sup>}, '$^{\\1}$')
        .gsub(%r{<sub>(.*?)</sub>}, '$_{\\1}$')
        .gsub(%r{<i>(.*?)</i>}, '\\textit{\\1}')
        .gsub('→', '$\\rightarrow$')
        .gsub('–', '--')
    end
  end
end

Liquid::Template.register_filter(Jekyll::HideCustomBibtex)

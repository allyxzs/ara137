.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara137 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara137 demo

grafico:
	./bin/ara137 grafico > assets/grafico.svg

serve:
	./bin/ara137 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara137 grafico > /tmp/ara137-grafico-check.svg
	diff assets/grafico.svg /tmp/ara137-grafico-check.svg
	./bin/ara137 demo > /dev/null
	./bin/ara137 simular exemplo/lancamento.json > /dev/null

clean:
	rm -rf node_modules dist
